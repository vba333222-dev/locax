import Decimal from "decimal.js";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import type { Db } from "./client";
import type { Tx } from "./promos";
import { parseProfile, type ContactChannel, type Profile } from "./profile";
import { ADJUSTMENT_TYPES, auditLog, balanceEntries, customers, LEDGER_KINDS, orders } from "./schema";

export type LedgerKind = (typeof LEDGER_KINDS)[number];
export type AdjustmentType = (typeof ADJUSTMENT_TYPES)[number];
export type BalanceErrorCode = "INSUFFICIENT_BALANCE" | "INVALID_INPUT" | "NOT_FOUND" | "OPEN_WITHDRAWAL" | "BELOW_MINIMUM";

export class BalanceError extends Error {
  constructor(
    public code: BalanceErrorCode,
    message: string,
    public detail?: { fields: string[] },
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
export async function addEntry(tx: Tx, e: { customerId: string; amountIdr: string; kind: LedgerKind; orderId?: string; withdrawalId?: string; note?: string; adjustmentType?: AdjustmentType; actor: string }): Promise<boolean> {
  const r = await tx
    .insert(balanceEntries)
    .values({ customerId: e.customerId, amountIdr: e.amountIdr, kind: e.kind, orderId: e.orderId ?? null, withdrawalId: e.withdrawalId ?? null, note: e.note ?? null, adjustmentType: e.adjustmentType ?? null, actor: e.actor })
    .onConflictDoNothing()
    .returning({ id: balanceEntries.id });
  return r.length > 0;
}

export async function listEntries(db: Db, customerId: string, limit = 100) {
  return db
    .select({ id: balanceEntries.id, kind: balanceEntries.kind, amountIdr: balanceEntries.amountIdr, note: balanceEntries.note, adjustmentType: sql<AdjustmentType | null>`${balanceEntries.adjustmentType}`, actor: balanceEntries.actor, reference: orders.reference, withdrawalId: balanceEntries.withdrawalId, createdAt: balanceEntries.createdAt })
    .from(balanceEntries)
    .leftJoin(orders, eq(orders.id, balanceEntries.orderId))
    .where(eq(balanceEntries.customerId, customerId))
    .orderBy(desc(balanceEntries.createdAt), desc(balanceEntries.id))
    .limit(limit);
}

/**
 * Owner correction, signed, with a reason and a type. Never takes the balance below zero; always audited.
 * Compensation only adds, a cash payout only takes away; an order correction must name one of this customer's orders,
 * and any type may name one (it is linked, never dropped).
 */
export async function adjustBalance(db: Db, customerId: string, amountIdr: string, reason: string, actor: string, opts: { type: AdjustmentType; reference?: string } = { type: "other" }): Promise<void> {
  const why = reason.trim();
  if (!/^-?\d+$/.test(amountIdr) || new Decimal(amountIdr).isZero() || why.length < 3 || why.length > 200) throw new BalanceError("INVALID_INPUT", "A whole, non-zero amount and a reason (3 to 200 characters) are needed.");
  const { type } = opts;
  if (!ADJUSTMENT_TYPES.includes(type)) throw new BalanceError("INVALID_INPUT", "Choose what the adjustment is for.");
  if (type === "compensation" && amountIdr.startsWith("-")) throw new BalanceError("INVALID_INPUT", "Compensation adds to the balance: enter a positive amount.");
  if (type === "cash_payout" && !amountIdr.startsWith("-")) throw new BalanceError("INVALID_INPUT", "A cash payout takes from the balance: enter a negative amount, e.g. -50000.");
  const reference = opts.reference?.trim().toUpperCase() ?? "";
  if (type === "order_correction" && !reference) throw new BalanceError("INVALID_INPUT", "An order correction needs the order reference.");
  await db.transaction(async (tx) => {
    let orderId: string | undefined;
    if (reference) {
      const [o] = await tx.select({ id: orders.id }).from(orders).where(and(eq(orders.reference, reference), eq(orders.customerId, customerId)));
      if (!o) throw new BalanceError("NOT_FOUND", `No order ${reference} for this customer.`);
      orderId = o.id;
    }
    const bal = await lockBalance(tx, customerId);
    if (new Decimal(bal).plus(amountIdr).isNegative()) throw new BalanceError("INSUFFICIENT_BALANCE", "The balance cannot go below zero.");
    await addEntry(tx, { customerId, amountIdr, kind: "adjustment", adjustmentType: type, orderId, note: why, actor });
    await tx.insert(auditLog).values({ actor, action: "balance.adjust", target: customerId, detail: { amountIdr, reason: why, type, ...(orderId ? { reference } : {}) } });
  });
}

// drizzle renders unqualified column names inside a subquery, so this one is written out
const balanceOf = sql<string>`coalesce((select sum(be.amount_idr) from balance_entries be where be.customer_id = "customers"."id"), 0)::text`.mapWith(String);

const profileCols = { fullName: customers.fullName, contactChannel: sql<ContactChannel | null>`${customers.contactChannel}`, contact: customers.contact, country: customers.country };

/** The customer's own profile (every field null until they fill it in) and when they joined. */
export async function getCustomerProfile(db: Db, customerId: string): Promise<Profile & { createdAt: Date }> {
  const [p] = await db.select({ ...profileCols, createdAt: customers.createdAt }).from(customers).where(eq(customers.id, customerId));
  if (!p) throw new BalanceError("NOT_FOUND", "No such customer.");
  return p;
}

/** Saves only the fields given (validated by parseProfile); bad input writes nothing and names the fields. */
export async function updateCustomerProfile(db: Db, customerId: string, input: unknown): Promise<Profile> {
  const r = parseProfile(input);
  if (!r.ok) throw new BalanceError("INVALID_INPUT", "Please check the highlighted fields.", { fields: r.fields });
  const [p] = await db.update(customers).set({ ...r.patch, profileUpdatedAt: new Date() }).where(eq(customers.id, customerId)).returning(profileCols);
  if (!p) throw new BalanceError("NOT_FOUND", "No such customer.");
  return p;
}

/** Admin: customers with their balance and profile, newest first; `q` searches the email and the name. */
export async function listCustomers(db: Db, q?: string, limit = 100) {
  const like = q?.trim() ? `%${q.trim().replace(/[%_\\]/g, "\\$&")}%` : null;
  return db
    .select({ id: customers.id, email: customers.email, createdAt: customers.createdAt, balanceIdr: balanceOf, ...profileCols })
    .from(customers)
    .where(like ? or(ilike(customers.email, like), ilike(customers.fullName, like)) : undefined)
    .orderBy(desc(customers.createdAt))
    .limit(limit);
}

export async function getCustomer(db: Db, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [c] = await db.select({ id: customers.id, email: customers.email, createdAt: customers.createdAt, balanceIdr: balanceOf, ...profileCols, profileUpdatedAt: customers.profileUpdatedAt }).from(customers).where(eq(customers.id, id));
  return c ?? null;
}

/** Clerk `user.updated`: the stored email follows the customer's primary address. */
export async function updateCustomerEmail(db: Db, clerkUserId: string, email: string): Promise<void> {
  await db.update(customers).set({ email }).where(eq(customers.clerkUserId, clerkUserId));
}
