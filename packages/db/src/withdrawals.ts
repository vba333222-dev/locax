import Decimal from "decimal.js";
import { and, desc, eq, type SQL } from "drizzle-orm";
import type { Db } from "./client";
import { addEntry, BalanceError, lockBalance } from "./balance";
import { decryptJson, encryptJson } from "./crypto";
import { auditLog, customers, withdrawals } from "./schema";
import { getSetting } from "./settings";

const isUnique = (e: unknown) => /withdrawals_one_open|duplicate key/i.test(String((e as Error).message) + String((e as { cause?: Error }).cause?.message));

/** The customer asks for part of their balance; the amount is taken (held) at once and comes back only if the request is rejected. */
export async function requestWithdrawal(db: Db, customerId: string, input: { amountIdr: string; method: "bank" | "ewallet"; details: Record<string, string> }, key: Buffer): Promise<{ id: string }> {
  if (!/^\d+$/.test(input.amountIdr) || !["bank", "ewallet"].includes(input.method)) throw new BalanceError("INVALID_INPUT", "A whole IDR amount and a bank or e-wallet are needed.");
  const min = await getSetting(db, "withdraw_min_idr");
  if (new Decimal(input.amountIdr).lt(min)) throw new BalanceError("BELOW_MINIMUM", `The smallest withdrawal is IDR ${min}.`);
  try {
    return await db.transaction(async (tx) => {
      const bal = await lockBalance(tx, customerId);
      const open = await tx.select({ id: withdrawals.id }).from(withdrawals).where(and(eq(withdrawals.customerId, customerId), eq(withdrawals.status, "REQUESTED")));
      if (open.length) throw new BalanceError("OPEN_WITHDRAWAL", "You already have a withdrawal waiting.");
      if (new Decimal(input.amountIdr).gt(bal)) throw new BalanceError("INSUFFICIENT_BALANCE", "That is more than your balance.");
      const [w] = await tx.insert(withdrawals).values({ customerId, amountIdr: input.amountIdr, method: input.method, detailsEnc: encryptJson(input.details, key) }).returning({ id: withdrawals.id });
      await addEntry(tx, { customerId, amountIdr: `-${input.amountIdr}`, kind: "withdrawal", withdrawalId: w!.id, note: `withdrawal to ${input.method}`, actor: "customer" });
      return { id: w!.id };
    });
  } catch (e) {
    if (!(e instanceof BalanceError) && isUnique(e)) throw new BalanceError("OPEN_WITHDRAWAL", "You already have a withdrawal waiting.");
    throw e;
  }
}

async function decide(db: Db, id: string, apply: (w: typeof withdrawals.$inferSelect, tx: Parameters<Parameters<Db["transaction"]>[0]>[0]) => Promise<void>) {
  await db.transaction(async (tx) => {
    const [w] = await tx.select().from(withdrawals).where(eq(withdrawals.id, id)).for("update");
    if (!w) throw new BalanceError("NOT_FOUND", "Withdrawal not found.");
    if (w.status !== "REQUESTED") throw new BalanceError("INVALID_INPUT", `This withdrawal is already ${w.status.toLowerCase()}.`);
    await apply(w, tx);
  });
}

export async function markWithdrawalPaid(db: Db, id: string, p: { paidRef: string; note?: string }, actor: string): Promise<void> {
  const ref = p.paidRef.trim();
  if (ref.length < 1 || ref.length > 100) throw new BalanceError("INVALID_INPUT", "Enter the transfer reference.");
  await decide(db, id, async (w, tx) => {
    await tx.update(withdrawals).set({ status: "PAID", paidRef: ref, adminNote: p.note?.trim() || null, decidedAt: new Date(), decidedBy: actor }).where(eq(withdrawals.id, w.id));
    await tx.insert(auditLog).values({ actor, action: "withdrawal.paid", target: w.id, detail: { amountIdr: w.amountIdr, paidRef: ref } });
  });
}

export async function rejectWithdrawal(db: Db, id: string, p: { reason: string }, actor: string): Promise<void> {
  const reason = p.reason.trim();
  if (reason.length < 3 || reason.length > 200) throw new BalanceError("INVALID_INPUT", "Give a reason (3 to 200 characters); the customer sees it.");
  await decide(db, id, async (w, tx) => {
    await tx.update(withdrawals).set({ status: "REJECTED", adminNote: reason, decidedAt: new Date(), decidedBy: actor }).where(eq(withdrawals.id, w.id));
    await addEntry(tx, { customerId: w.customerId, amountIdr: w.amountIdr, kind: "withdrawal_return", withdrawalId: w.id, note: reason, actor });
    await tx.insert(auditLog).values({ actor, action: "withdrawal.rejected", target: w.id, detail: { amountIdr: w.amountIdr, reason } });
  });
}

export async function listWithdrawals(db: Db, opts: { status?: string; customerId?: string; limit?: number } = {}) {
  const where: SQL[] = [];
  if (opts.status) where.push(eq(withdrawals.status, opts.status));
  if (opts.customerId) where.push(eq(withdrawals.customerId, opts.customerId));
  return db
    .select({ id: withdrawals.id, customerId: withdrawals.customerId, email: customers.email, amountIdr: withdrawals.amountIdr, method: withdrawals.method, status: withdrawals.status, adminNote: withdrawals.adminNote, paidRef: withdrawals.paidRef, createdAt: withdrawals.createdAt, decidedAt: withdrawals.decidedAt, decidedBy: withdrawals.decidedBy })
    .from(withdrawals)
    .innerJoin(customers, eq(customers.id, withdrawals.customerId))
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(withdrawals.createdAt))
    .limit(opts.limit ?? 100);
}

/** Operator-only: decrypt where to send a withdrawal. Callers must authorise and audit the read. */
export async function readWithdrawalDetails(db: Db, id: string, key: Buffer): Promise<Record<string, string> | null> {
  const [w] = await db.select({ enc: withdrawals.detailsEnc }).from(withdrawals).where(eq(withdrawals.id, id));
  return w ? decryptJson<Record<string, string>>(w.enc, key) : null;
}
