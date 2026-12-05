import Decimal from "decimal.js";
import { desc, eq, ilike, sql } from "drizzle-orm";
import type { Db } from "./client";
import type { Tx } from "./promos";
import { auditLog, balanceEntries, customers, LEDGER_KINDS, orders } from "./schema";

export type LedgerKind = (typeof LEDGER_KINDS)[number];
export type BalanceErrorCode = "INSUFFICIENT_BALANCE" | "INVALID_INPUT" | "NOT_FOUND" | "OPEN_WITHDRAWAL" | "BELOW_MINIMUM";

export class BalanceError extends Error {
  constructor(
    public code: BalanceErrorCode,
    message: string,
  ) {
    super(message);
  }
}

/** The customer row for a Clerk user, created on first use (later email changes arrive through updateCustomerEmail). */
export async function ensureCustomer(db: Db, clerkUserId: string, email: string): Promise<{ id: string; email: string }> {
  const [row] = await db
    .insert(customers)
    .values({ clerkUserId, email })
    .onConflictDoUpdate({ target: customers.clerkUserId, set: { email } })
    .returning({ id: customers.id, email: customers.email });
  return row!;
}

const total = sql<string>`coalesce(sum(${balanceEntries.amountIdr}), 0)::text`.mapWith(String);

export async function getBalance(db: Db | Tx, customerId: string): Promise<string> {
  const [r] = await db.select({ s: total }).from(balanceEntries).where(eq(balanceEntries.customerId, customerId));
  return r?.s ?? "0";
}

/** Locks the customer (so concurrent debits queue) and returns the balance. Call before any debit in the same transaction. */
export async function lockBalance(tx: Tx, customerId: string): Promise<string> {
  const [c] = await tx.select({ id: customers.id }).from(customers).where(eq(customers.id, customerId)).for("update");
  if (!c) throw new BalanceError("NOT_FOUND", "Customer not found.");
  return getBalance(tx, customerId);
}

/** Inserts one ledger row. False when the (order|withdrawal, kind) unique index already holds it, so retries are no-ops. */
export async function addEntry(tx: Tx, e: { customerId: string; amountIdr: string; kind: LedgerKind; orderId?: string; withdrawalId?: string; note?: string; actor: string }): Promise<boolean> {
  const r = await tx
    .insert(balanceEntries)
    .values({ customerId: e.customerId, amountIdr: e.amountIdr, kind: e.kind, orderId: e.orderId ?? null, withdrawalId: e.withdrawalId ?? null, note: e.note ?? null, actor: e.actor })
    .onConflictDoNothing()
    .returning({ id: balanceEntries.id });
  return r.length > 0;
}

export async function listEntries(db: Db, customerId: string, limit = 100) {
  return db
    .select({ id: balanceEntries.id, kind: balanceEntries.kind, amountIdr: balanceEntries.amountIdr, note: balanceEntries.note, actor: balanceEntries.actor, reference: orders.reference, withdrawalId: balanceEntries.withdrawalId, createdAt: balanceEntries.createdAt })
    .from(balanceEntries)
    .leftJoin(orders, eq(orders.id, balanceEntries.orderId))
    .where(eq(balanceEntries.customerId, customerId))
    .orderBy(desc(balanceEntries.createdAt), desc(balanceEntries.id))
    .limit(limit);
}

/** Owner correction, signed, with a reason. Never takes the balance below zero; always audited. */
export async function adjustBalance(db: Db, customerId: string, amountIdr: string, reason: string, actor: string): Promise<void> {
  const why = reason.trim();
  if (!/^-?\d+$/.test(amountIdr) || new Decimal(amountIdr).isZero() || why.length < 3 || why.length > 200) throw new BalanceError("INVALID_INPUT", "A whole, non-zero amount and a reason (3 to 200 characters) are needed.");
  await db.transaction(async (tx) => {
    const bal = await lockBalance(tx, customerId);
    if (new Decimal(bal).plus(amountIdr).isNegative()) throw new BalanceError("INSUFFICIENT_BALANCE", "The balance cannot go below zero.");
    await addEntry(tx, { customerId, amountIdr, kind: "adjustment", note: why, actor });
    await tx.insert(auditLog).values({ actor, action: "balance.adjust", target: customerId, detail: { amountIdr, reason: why } });
  });
}

// drizzle renders unqualified column names inside a subquery, so this one is written out
const balanceOf = sql<string>`coalesce((select sum(be.amount_idr) from balance_entries be where be.customer_id = "customers"."id"), 0)::text`.mapWith(String);

/** Admin: customers with their balance, newest first; `q` searches the email. */
export async function listCustomers(db: Db, q?: string, limit = 100) {
  return db
    .select({ id: customers.id, email: customers.email, createdAt: customers.createdAt, balanceIdr: balanceOf })
    .from(customers)
    .where(q?.trim() ? ilike(customers.email, `%${q.trim().replace(/[%_\\]/g, "\\$&")}%`) : undefined)
    .orderBy(desc(customers.createdAt))
    .limit(limit);
}

export async function getCustomer(db: Db, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [c] = await db.select({ id: customers.id, email: customers.email, createdAt: customers.createdAt, balanceIdr: balanceOf }).from(customers).where(eq(customers.id, id));
  return c ?? null;
}

/** Clerk `user.updated`: the stored email follows the customer's primary address. */
export async function updateCustomerEmail(db: Db, clerkUserId: string, email: string): Promise<void> {
  await db.update(customers).set({ email }).where(eq(customers.clerkUserId, clerkUserId));
}
