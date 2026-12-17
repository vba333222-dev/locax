import { atmSplit, calculateQuote, type QuoteBreakdown } from "@locax/pricing";
import Decimal from "decimal.js";
import { and, desc, eq, gt, gte, isNull, lt, lte, notExists, sql } from "drizzle-orm";
import { randomBytes, randomInt } from "node:crypto";
import type { Db } from "./client";
import { decryptJson, encryptJson } from "./crypto";
import { getSetting } from "./settings";
import { checkPromo, PROMO_RELEASED, type PromoCheck, type Tx } from "./promos";
import { addEntry, lockBalance } from "./balance";
import { balanceEntries, incomingTransfers, locations, networks, orderEvents, orders, type OrderStatus } from "./schema";

/** Allowed status transitions. Anything not listed is refused. */
export const TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING_DEPOSIT: ["DEPOSIT_RECEIVED", "EXPIRED", "CANCELLED"],
  DEPOSIT_RECEIVED: ["UNDER_REVIEW", "REQUOTE_REQUIRED", "REJECTED"],
  UNDER_REVIEW: ["APPROVED", "REQUOTE_REQUIRED", "REJECTED"],
  // Deposit arrived after the quote expired: an operator must requote explicitly, or refund.
  REQUOTE_REQUIRED: ["UNDER_REVIEW", "REJECTED", "CANCELLED"],
  APPROVED: ["PAYING_OUT", "REJECTED"],
  PAYING_OUT: ["COMPLETED", "REJECTED"],
  REJECTED: ["REFUNDED"],
  EXPIRED: ["REQUOTE_REQUIRED"],
  COMPLETED: [],
  REFUNDED: [],
  CANCELLED: [],
};

export type OrderErrorCode =
  | "ORDERS_CLOSED"
  | "RATE_UNAVAILABLE"
  | "QUOTE_INVALID"
  | "NETWORK_UNAVAILABLE"
  | "LOCATION_UNAVAILABLE"
  | "INVALID_INPUT"
  | "NOT_FOUND"
  | "INVALID_TRANSITION"
  | "CONFLICT"
  | "PROMO_INVALID"
  | "ACCOUNT_REQUIRED"
  | "ATM_TOO_SMALL"
  | "BALANCE_CHANGED"
  | "METHOD_UNAVAILABLE"
  | "TOO_MANY_ORDERS";

export class OrderError extends Error {
  constructor(
    readonly code: OrderErrorCode,
    message: string,
    readonly detail?: Record<string, unknown>,
  ) {
    super(message);
  }
}

/** The subset of the market-worker's public rate that an order needs. */
export interface RateInput {
  status: "ok" | "degraded" | "unavailable";
  rate: string | null;
  source: string | null;
  transport: string | null;
  basis: string;
  ageMs: number | null;
  staleMs: number;
}

export interface OrderDeps {
  getRate: () => Promise<RateInput>;
  now?: () => Date;
  /**
   * Hard switch from the environment (ORDERS_ENABLED=true). Real-money orders need BOTH this and the
   * `orders_enabled` setting, so a database edit alone cannot open the product.
   */
  ordersHardEnabled: boolean;
  encryptionKey: Buffer;
  /** Customer accounts are configured: ATM then needs a signed-in customer and pays whole notes, the rest to the balance. */
  accountsEnabled?: boolean;
  /** Unpaid orders one contact may place in 24 hours; unset = no limit. */
  maxUnpaidPerContact?: number;
}

export interface CreateOrderInput {
  usdt: string;
  networkId: string;
  payoutMethod: "cash" | "bank" | "ewallet" | "atm";
  locationSlug?: string | null;
  customerName: string;
  customerContact: string;
  payoutDetails?: Record<string, unknown>;
  /** Optional promo code; an invalid one refuses the order (PROMO_INVALID with the reason), never dropped silently. */
  promoCode?: string;
  /** The signed-in customer placing the order, if any. */
  customerId?: string | null;
  /** Take the customer's whole balance into this order's payout. */
  useBalance?: boolean;
  /** The balance the customer saw; if it changed before submit (e.g. a withdrawal in another tab) the order is refused, not silently different. */
  expectedBalanceIdr?: string;
}

const promoRefused = (r: Extract<PromoCheck, { ok: false }>) => new OrderError("PROMO_INVALID", "This promo code cannot be used.", { reason: r.reason, ...(r.minUsdt ? { minUsdt: r.minUsdt } : {}) });

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // Crockford base32, no I L O U
export function newReference(): string {
  const b = randomBytes(10);
  let s = "";
  for (let i = 0; i < 10; i++) s += ALPHABET[b[i]! & 31];
  return `LX-${s.slice(0, 5)}-${s.slice(5)}`;
}

/** How long an unpaid order can still be paid late: its exact amount stays reserved, and a late payment is still shown to the admin. */
export const LATE_PAYMENT_DAYS = 30;

/**
 * The amount this order asks for: the quoted one plus 0.0001 to 0.0099 USDT that no other unpaid order to the same address has,
 * so an exact payment names its customer. Call with the network row locked, or two orders could pick the same amount.
 */
async function uniqueAmount(tx: Tx, networkId: string, address: string, quoted: string, now: Date): Promise<string> {
  const base = new Decimal(quoted);
  const rows = await tx
    .select({ amount: orders.usdtToSend })
    .from(orders)
    .where(and(eq(orders.networkId, networkId), eq(orders.depositAddress, address), isNull(orders.depositTxHash), gte(orders.createdAt, new Date(now.getTime() - LATE_PAYMENT_DAYS * 86_400_000)), gt(orders.usdtToSend, quoted), lt(orders.usdtToSend, base.plus("0.1").toFixed())));
  const taken = new Set(rows.map((r) => new Decimal(r.amount).toFixed()));
  const steps = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => base.plus(new Decimal(from + i).div(10_000)).toFixed());
  for (const range of [steps(1, 99), steps(100, 999)]) {
    const free = range.filter((a) => !taken.has(a));
    if (free.length) return free[randomInt(free.length)]!;
  }
  // shortcut: 999 unpaid orders for one amount in 30 days repeat one, and the admin is told to check; add a decimal if that ever happens
  return steps(1, 999)[randomInt(999)]!;
}

export interface PublicOrder {
  reference: string;
  status: OrderStatus;
  network: { id: string; label: string; standard: string };
  payoutMethod: string;
  locationSlug: string | null;
  quote: Omit<QuoteBreakdown, "networkFeeOriginal"> & { networkFee: QuoteBreakdown["networkFeeOriginal"]; source: string; transport: string };
  quoteExpiresAt: string;
  quoteVersion: number;
  /** Only shown while the order can still receive a deposit. */
  depositAddress: string | null;
  promo: { title: string; code: string } | null;
  /** Balance taken into this order; totalPayoutIdr = quote.payoutIdr + balanceUsedIdr. */
  balanceUsedIdr: string;
  totalPayoutIdr: string;
  /** ATM orders of a signed-in customer: notes paid at the ATM, and the remainder for the balance (credited on completion). */
  atm: { atmIdr: string; remainderIdr: string; credited: boolean } | null;
  createdAt: string;
}

type OrderRow = typeof orders.$inferSelect;

async function hasEntry(db: Db | Tx, orderId: string, kind: "atm_remainder" | "order_use_return"): Promise<boolean> {
  const r = await db.select({ id: balanceEntries.id }).from(balanceEntries).where(and(eq(balanceEntries.orderId, orderId), eq(balanceEntries.kind, kind)));
  return r.length > 0;
}

/** Ledger side effects of a status change: credit the ATM remainder on completion, give back used balance when the order does not go ahead. */
async function ledgerOnStatus(tx: Tx, row: Pick<OrderRow, "id" | "customerId" | "remainderIdr" | "balanceUsedIdr" | "reference">, to: OrderStatus) {
  if (!row.customerId) return;
  if (to === "COMPLETED" && row.remainderIdr && row.remainderIdr !== "0")
    await addEntry(tx, { customerId: row.customerId, amountIdr: row.remainderIdr, kind: "atm_remainder", orderId: row.id, note: `ATM remainder of ${row.reference}`, actor: "system" });
  if (PROMO_RELEASED.includes(to) && row.balanceUsedIdr !== "0")
    await addEntry(tx, { customerId: row.customerId, amountIdr: row.balanceUsedIdr, kind: "order_use_return", orderId: row.id, note: `${row.reference} did not go ahead`, actor: "system" });
}

async function toPublic(db: Db, row: OrderRow, now: Date = new Date()): Promise<PublicOrder> {
  const [net] = await db.select().from(networks).where(eq(networks.id, row.networkId));
  const snap = row.quoteSnapshot as QuoteBreakdown;
  const { networkFeeOriginal, ...rest } = snap;
  return {
    reference: row.reference,
    status: row.status,
    network: { id: row.networkId, label: net?.label ?? row.networkId, standard: net?.standard ?? "" },
    payoutMethod: row.payoutMethod,
    locationSlug: row.locationSlug,
    quote: { ...rest, networkFee: networkFeeOriginal, source: row.rateSource, transport: row.rateTransport },
    quoteExpiresAt: row.quoteExpiresAt.toISOString(),
    quoteVersion: row.quoteVersion,
    // The address goes at the quote time, not at expiry (which waits a grace): the server, not the device clock, decides.
    depositAddress: row.status === "PENDING_DEPOSIT" && row.quoteExpiresAt.getTime() > now.getTime() ? row.depositAddress : null,
    promo: row.promoTitle && row.promoCode ? { title: row.promoTitle, code: row.promoCode } : null,
    balanceUsedIdr: row.balanceUsedIdr,
    totalPayoutIdr: row.payoutIdr,
    atm: row.atmIdr !== null && row.remainderIdr !== null ? { atmIdr: row.atmIdr, remainderIdr: row.remainderIdr, credited: await hasEntry(db, row.id, "atm_remainder") } : null,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function createOrder(db: Db, deps: OrderDeps, input: CreateOrderInput): Promise<PublicOrder> {
  const now = (deps.now ?? (() => new Date()))();

  if (!deps.ordersHardEnabled || !(await getSetting(db, "orders_enabled"))) {
    throw new OrderError("ORDERS_CLOSED", "Ordering is not open.");
  }

  const name = input.customerName.trim();
  const contact = input.customerContact.trim();
  if (name.length < 2 || name.length > 120 || contact.length < 3 || contact.length > 200) throw new OrderError("INVALID_INPUT", "Name or contact is invalid.");
  if (!["cash", "bank", "ewallet", "atm"].includes(input.payoutMethod)) throw new OrderError("INVALID_INPUT", "Unknown payout method.");
  if (!(await getSetting(db, "payout_methods"))[input.payoutMethod]) throw new OrderError("METHOD_UNAVAILABLE", "This payout method is not available right now.", { method: input.payoutMethod });
  const customerId = input.customerId ?? null;
  if (input.payoutMethod === "atm" && deps.accountsEnabled && !customerId) throw new OrderError("ACCOUNT_REQUIRED", "Sign in to use cardless ATM: the banknote remainder goes to your balance.");
  const splitAtm = input.payoutMethod === "atm" && !!deps.accountsEnabled && !!customerId;

  const [net] = await db.select().from(networks).where(eq(networks.id, input.networkId));
  if (!net || !net.enabled || !net.depositAddress) throw new OrderError("NETWORK_UNAVAILABLE", "This network is not available.");

  let courierFee = "0";
  let locationSlug: string | null = null;
  if (input.payoutMethod === "cash") {
    const [loc] = await db.select().from(locations).where(eq(locations.slug, input.locationSlug ?? ""));
    if (!loc || !loc.enabled || !loc.delivery) throw new OrderError("LOCATION_UNAVAILABLE", "Cash delivery is not available in this area.");
    courierFee = loc.courierFeeIdr;
    locationSlug = loc.slug;
  }

  // Rate: only a fresh, present price. No demo or cached fallback, ever.
  const r = await deps.getRate().catch(() => null);
  if (!r || r.status === "unavailable" || !r.rate || !r.source || !r.transport || r.ageMs === null || r.ageMs > r.staleMs) {
    throw new OrderError("RATE_UNAVAILABLE", "No fresh market rate is available right now.");
  }

  const pricing = await getSetting(db, "pricing");
  // checked here to price the quote, and again under a lock inside the transaction (the last use cannot go twice)
  let promo: Extract<PromoCheck, { ok: true }> | null = null;
  if (input.promoCode?.trim()) {
    const c = await checkPromo(db, input.promoCode, input.usdt, contact, now);
    if (!c.ok) throw promoRefused(c);
    promo = c;
  }
  const result = calculateQuote({
    usdt: input.usdt,
    rate: r.rate,
    config: pricing,
    networkFee: { amount: net.feeAmount, denomination: net.feeDenomination as "USDT" | "IDR" },
    courierFeeIdr: courierFee,
    ...(promo ? { promo: { kind: promo.promo.kind, value: promo.promo.value } } : {}),
  });
  if (!result.ok) throw new OrderError("QUOTE_INVALID", result.message, { code: result.code, limit: result.limit });
  const q = result.quote;

  const validity = await getSetting(db, "quote_validity_seconds");
  const expiresAt = new Date(now.getTime() + validity * 1000);
  const payoutEnc = input.payoutDetails ? encryptJson(input.payoutDetails, deps.encryptionKey) : null;
  const atmNote = splitAtm ? await getSetting(db, "atm_note_idr") : null;

  for (let attempt = 0; attempt < 5; attempt++) {
    const reference = newReference();
    try {
      return await db.transaction(async (tx) => {
        if (promo) {
          const again = await checkPromo(tx, promo.code, input.usdt, contact, now, true);
          if (!again.ok) throw promoRefused(again);
        }
        // the whole balance, under the customer lock so two orders cannot both take it
        const balanceUsed = customerId && input.useBalance ? await lockBalance(tx, customerId) : "0";
        if (input.useBalance && input.expectedBalanceIdr !== undefined && input.expectedBalanceIdr !== balanceUsed) throw new OrderError("BALANCE_CHANGED", "Your balance changed. Check the new amount and submit again.", { balanceIdr: balanceUsed });
        const payoutIdr = new Decimal(q.payoutIdr).plus(balanceUsed).toFixed(0);
        const split = atmNote ? atmSplit(payoutIdr, atmNote) : null;
        if (split && split.atmIdr === "0") throw new OrderError("ATM_TOO_SMALL", "This payout is below one ATM banknote. Pick another payout method or a larger amount.", { noteIdr: atmNote });
        // one order at a time per network from here: the unpaid count and the unique amount must see each other
        await tx.select({ id: networks.id }).from(networks).where(eq(networks.id, net.id)).for("no key update");
        if (deps.maxUnpaidPerContact !== undefined) {
          const [c] = await tx.select({ n: sql<number>`count(*)::int` }).from(orders).where(and(sql`lower(${orders.customerContact}) = ${contact.toLowerCase()}`, isNull(orders.depositTxHash), gte(orders.createdAt, new Date(now.getTime() - 86_400_000))));
          if (c!.n >= deps.maxUnpaidPerContact) throw new OrderError("TOO_MANY_ORDERS", "Too many unpaid orders for this contact.");
        }
        const usdtToSend = await uniqueAmount(tx, net.id, net.depositAddress!, q.usdtToSend, now);
        const [row] = await tx
          .insert(orders)
          .values({
            reference,
            networkId: net.id,
            payoutMethod: input.payoutMethod,
            locationSlug,
            usdtAmount: q.usdt,
            usdtToSend,
            rateIdr: q.rate,
            rateSource: r.source!,
            rateBasis: r.basis,
            rateTransport: r.transport!,
            rateAgeMs: Math.round(r.ageMs!),
            grossIdr: q.grossIdr,
            spreadIdr: q.spreadIdr,
            spreadPercent: q.spreadPercent,
            ...(promo ? { promoId: promo.promo.id, promoCode: promo.code, promoTitle: promo.promo.title, promoKind: promo.promo.kind, promoValue: promo.promo.value } : {}),
            promoIdr: q.promoIdr,
            serviceFeeIdr: q.serviceFeeIdr,
            networkFeeIdr: q.networkFeeIdr,
            courierFeeIdr: q.courierFeeIdr,
            payoutIdr,
            balanceUsedIdr: balanceUsed,
            customerId,
            atmIdr: split?.atmIdr ?? null,
            remainderIdr: split?.remainderIdr ?? null,
            feeMode: q.serviceFeeMode,
            servicePercent: q.servicePercent,
            quoteSnapshot: { ...q, usdtToSend },
            quoteExpiresAt: expiresAt,
            depositAddress: net.depositAddress!,
            customerName: name,
            customerContact: contact,
            payoutDetailsEnc: payoutEnc,
            createdAt: now,
            updatedAt: now,
          })
          .returning();
        if (balanceUsed !== "0") await addEntry(tx, { customerId: customerId!, amountIdr: `-${balanceUsed}`, kind: "order_use", orderId: row!.id, note: `used in ${reference}`, actor: "customer" });
        await tx.insert(orderEvents).values({ orderId: row!.id, fromStatus: null, toStatus: "PENDING_DEPOSIT", actor: "customer", note: `quote v1 locked, rate ${q.rate} (${r.source}, ${r.transport})`, createdAt: now });
        return toPublic(tx as unknown as Db, row!, now);
      });
    } catch (e) {
      if (!/orders_reference_unique|duplicate key/i.test(String((e as Error).message) + String((e as { cause?: Error }).cause?.message))) throw e;
    }
  }
  throw new OrderError("CONFLICT", "Could not allocate a reference, try again.");
}

export async function getPublicOrder(db: Db, reference: string, now: Date = new Date()): Promise<PublicOrder> {
  const [row] = await db.select().from(orders).where(eq(orders.reference, reference));
  if (!row) throw new OrderError("NOT_FOUND", "Order not found.");
  return toPublic(db, row, now);
}

/** The customer's own cancel: only while the quote is open. After it, a payment may already be on its way, so an operator decides. */
export async function cancelByCustomer(db: Db, reference: string, now: Date = new Date()): Promise<OrderStatus> {
  const [row] = await db.select({ quoteExpiresAt: orders.quoteExpiresAt }).from(orders).where(eq(orders.reference, reference));
  if (!row) throw new OrderError("NOT_FOUND", "Order not found.");
  if (row.quoteExpiresAt.getTime() <= now.getTime()) throw new OrderError("INVALID_TRANSITION", "This quote has ended. If you already sent USDT, we will match it to your order.");
  await transitionOrder(db, reference, "CANCELLED", "customer", "cancelled by customer", now);
  return "CANCELLED";
}

/** A market rate fit to lock for the books: present, not unavailable, not stale. Anything else is null (never blocks). */
export function snapshotRate(r: RateInput | null): string | null {
  if (!r || r.status === "unavailable" || !r.rate || !r.source || r.ageMs === null || r.ageMs > r.staleMs) return null;
  return r.rate;
}

/** Atomic status change with history. Row-locked, so two operators cannot both win a race. */
export async function transitionOrder(db: Db, reference: string, to: OrderStatus, actor: string, note?: string, now: Date = new Date(), opts: { rateIdr?: string | null } = {}): Promise<OrderStatus> {
  return db.transaction(async (tx) => {
    const [row] = await tx.select().from(orders).where(eq(orders.reference, reference)).for("update");
    if (!row) throw new OrderError("NOT_FOUND", "Order not found.");
    if (!TRANSITIONS[row.status].includes(to)) throw new OrderError("INVALID_TRANSITION", `Cannot move from ${row.status} to ${to}.`, { from: row.status, to });
    if (row.status === "REQUOTE_REQUIRED" && to === "UNDER_REVIEW") {
      // Leaving "requote required" is only possible after an explicit requote, so a late deposit can never
      // proceed at the old price by a stray click.
      const ev = await tx.select().from(orderEvents).where(eq(orderEvents.orderId, row.id)).orderBy(desc(orderEvents.id));
      const entered = ev.find((e) => e.toStatus === "REQUOTE_REQUIRED" && e.fromStatus !== "REQUOTE_REQUIRED");
      const requoted = ev.find((e) => e.fromStatus === "REQUOTE_REQUIRED" && e.toStatus === "REQUOTE_REQUIRED" && (e.note ?? "").startsWith("requoted"));
      if (!entered || !requoted || requoted.id < entered.id) throw new OrderError("INVALID_TRANSITION", "Issue a new quote first: this order's deposit arrived after its quote expired.", { from: row.status, to });
    }
    await tx
      .update(orders)
      .set({
        status: to,
        updatedAt: now,
        completedAt: to === "COMPLETED" ? now : row.completedAt,
        // finance: the completion rate, and the deposit rate too if the feed was down when the deposit came in
        ...(to === "COMPLETED" && opts.rateIdr && !row.completeRateIdr ? { completeRateIdr: opts.rateIdr, completeRateAt: now } : {}),
        ...(to === "COMPLETED" && opts.rateIdr && !row.depositRateIdr ? { depositRateIdr: opts.rateIdr, depositRateAt: now } : {}),
      })
      .where(eq(orders.id, row.id));
    await tx.insert(orderEvents).values({ orderId: row.id, fromStatus: row.status, toStatus: to, actor, note: note ?? null, createdAt: now });
    await ledgerOnStatus(tx, row, to);
    return row.status;
  });
}

/** How long past its quote an unpaid order waits before it expires: time for an on-time payment to be seen and recorded. */
export const EXPIRY_GRACE_MS = 180_000;

/** Marks PENDING_DEPOSIT orders EXPIRED once their quote is EXPIRY_GRACE_MS overdue. Safe to run often and concurrently. */
export async function expireDueOrders(db: Db, now: Date = new Date()): Promise<number> {
  return db.transaction(async (tx) => {
    const due = await tx
      .update(orders)
      .set({ status: "EXPIRED", updatedAt: now })
      .where(
        and(
          eq(orders.status, "PENDING_DEPOSIT"),
          lt(orders.quoteExpiresAt, new Date(now.getTime() - EXPIRY_GRACE_MS)),
          // A transfer seen on time but not yet confirmed by an admin holds the order: expiring it would force a requote on an on-time customer.
          notExists(tx.select({ one: sql`1` }).from(incomingTransfers).where(and(eq(incomingTransfers.status, "NEW"), eq(incomingTransfers.networkId, orders.networkId), eq(incomingTransfers.toAddress, orders.depositAddress), gte(incomingTransfers.blockTime, orders.createdAt), lte(incomingTransfers.blockTime, orders.quoteExpiresAt)))),
        ),
      )
      .returning({ id: orders.id, customerId: orders.customerId, remainderIdr: orders.remainderIdr, balanceUsedIdr: orders.balanceUsedIdr, reference: orders.reference });
    for (const d of due) await ledgerOnStatus(tx, d, "EXPIRED");
    if (due.length) await tx.insert(orderEvents).values(due.map((d) => ({ orderId: d.id, fromStatus: "PENDING_DEPOSIT", toStatus: "EXPIRED", actor: "system", note: "quote validity elapsed", createdAt: now })));
    return due.length;
  });
}

/** One form per transaction: trimmed, lowercase, no leading 0x. A hash typed in another case or with 0x is the same transfer. */
export function canonicalTxHash(raw: string): string {
  return raw.trim().toLowerCase().replace(/^0x/, "");
}

/**
 * An operator confirmed a deposit (manual verification until chain monitoring exists).
 * On time and exact -> DEPOSIT_RECEIVED. Late (expired) -> REQUOTE_REQUIRED, never silently repriced.
 * Amount differs from the quote -> goes to review with a note instead of being auto-accepted.
 */
export async function recordDeposit(db: Db, reference: string, p: { txHash: string; amountUsdt: string; actor: string; rateIdr?: string | null; receivedAt?: Date | null }, now: Date = new Date()): Promise<OrderStatus> {
  const txHash = canonicalTxHash(p.txHash);
  if (!/^[a-z0-9]{16,128}$/.test(txHash)) throw new OrderError("INVALID_INPUT", "Transaction hash looks invalid.");
  if (!/^\d+(\.\d{1,8})?$/.test(p.amountUsdt)) throw new OrderError("INVALID_INPUT", "Amount must be a plain decimal.");
  return db.transaction(async (tx) => {
    const [row] = await tx.select().from(orders).where(eq(orders.reference, reference)).for("update");
    if (!row) throw new OrderError("NOT_FOUND", "Order not found.");
    const dup = await tx.select({ id: orders.id }).from(orders).where(and(eq(orders.depositTxHash, txHash)));
    if (dup.length) throw new OrderError("CONFLICT", "This transaction hash is already linked to an order.");
    // Lateness follows the chain time when we have it: a late click must never cost an on-time customer their rate.
    const at = p.receivedAt ?? now;
    if (at.getTime() > now.getTime() + 60_000 || at.getTime() < row.createdAt.getTime() - 60_000) throw new OrderError("INVALID_INPUT", "Transfer time is outside this order's life.");
    const onTime = at.getTime() <= row.quoteExpiresAt.getTime();
    // An EXPIRED order already released its promo and balance, so it is never revived: requote, with the chain time noted.
    const late = row.status === "EXPIRED" || (row.status === "PENDING_DEPOSIT" && !onTime);
    const to: OrderStatus = late ? "REQUOTE_REQUIRED" : "DEPOSIT_RECEIVED";
    if (row.status !== "PENDING_DEPOSIT" && row.status !== "EXPIRED") throw new OrderError("INVALID_TRANSITION", `Cannot record a deposit in ${row.status}.`);
    const mismatch = !sameDecimal(row.usdtToSend, p.amountUsdt);
    try {
      await tx.transaction(async (sp) => sp.update(orders).set({ status: to, depositTxHash: txHash, depositReceivedUsdt: p.amountUsdt, updatedAt: now, ...(p.rateIdr && !row.depositRateIdr ? { depositRateIdr: p.rateIdr, depositRateAt: now } : {}) }).where(eq(orders.id, row.id)));
    } catch (e) {
      if (/orders_deposit_tx_unique|duplicate key/i.test(String((e as Error).message) + String((e as { cause?: Error }).cause?.message))) throw new OrderError("CONFLICT", "This transaction hash is already linked to an order.");
      throw e;
    }
    const notes = [row.status === "EXPIRED" && p.receivedAt && onTime ? `paid on time per chain at ${p.receivedAt.toISOString()}` : null, late ? "deposit after quote expiry: requote required" : "deposit confirmed", mismatch ? `AMOUNT MISMATCH: expected ${row.usdtToSend}, received ${p.amountUsdt}` : null].filter(Boolean).join("; ");
    await tx.insert(orderEvents).values({ orderId: row.id, fromStatus: row.status, toStatus: to, actor: p.actor, note: notes, createdAt: now });
    return to;
  });
}

export function sameDecimal(a: string, b: string): boolean {
  const norm = (s: string) => (s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s);
  return norm(a) === norm(b);
}

/**
 * Explicit, audited requote for an order that needs a new price (late deposit). The customer-visible quote
 * changes only through this call, which bumps quoteVersion and records old and new payout in the history.
 */
export async function requoteOrder(db: Db, deps: Pick<OrderDeps, "getRate" | "now">, reference: string, actor: string): Promise<PublicOrder> {
  const now = (deps.now ?? (() => new Date()))();
  const r = await deps.getRate().catch(() => null);
  if (!r || r.status === "unavailable" || !r.rate || !r.source || !r.transport || r.ageMs === null || r.ageMs > r.staleMs) throw new OrderError("RATE_UNAVAILABLE", "No fresh market rate is available right now.");
  const pricing = await getSetting(db, "pricing");
  const validity = await getSetting(db, "quote_validity_seconds");
  return db.transaction(async (tx) => {
    const [row] = await tx.select().from(orders).where(eq(orders.reference, reference)).for("update");
    if (!row) throw new OrderError("NOT_FOUND", "Order not found.");
    if (row.status !== "REQUOTE_REQUIRED") throw new OrderError("INVALID_TRANSITION", "Only orders awaiting a requote can be requoted.");
    const [net] = await tx.select().from(networks).where(eq(networks.id, row.networkId));
    const old = row.quoteSnapshot as QuoteBreakdown;
    const result = calculateQuote({ usdt: row.usdtAmount, rate: r.rate!, config: pricing, networkFee: { amount: net!.feeAmount, denomination: net!.feeDenomination as "USDT" | "IDR" }, courierFeeIdr: row.courierFeeIdr, ...(row.promoKind && row.promoValue ? { promo: { kind: row.promoKind as "percent" | "idr", value: row.promoValue } } : {}) });
    if (!result.ok) throw new OrderError("QUOTE_INVALID", result.message, { code: result.code });
    // the deposit is already here (that is why we requote): the amount to send stays the one the customer was given
    const q = { ...result.quote, usdtToSend: old.usdtToSend };
    // balance used here was already given back when the order expired: a revived order must not spend it twice
    const balanceUsed = (await hasEntry(tx, row.id, "order_use_return")) ? "0" : row.balanceUsedIdr;
    const payoutIdr = new Decimal(q.payoutIdr).plus(balanceUsed).toFixed(0);
    let split: { atmIdr: string; remainderIdr: string } | null = null;
    if (row.atmIdr !== null) {
      split = atmSplit(payoutIdr, await getSetting(tx as unknown as Db, "atm_note_idr"));
      if (split.atmIdr === "0") throw new OrderError("ATM_TOO_SMALL", "The new payout is below one ATM banknote. Reject the order and refund the USDT.");
    }
    const [upd] = await tx
      .update(orders)
      .set({
        rateIdr: q.rate, rateSource: r.source!, rateBasis: r.basis, rateTransport: r.transport!, rateAgeMs: Math.round(r.ageMs!),
        grossIdr: q.grossIdr, spreadIdr: q.spreadIdr, spreadPercent: q.spreadPercent, promoIdr: q.promoIdr, serviceFeeIdr: q.serviceFeeIdr, networkFeeIdr: q.networkFeeIdr, courierFeeIdr: q.courierFeeIdr, payoutIdr,
        balanceUsedIdr: balanceUsed, ...(split ? { atmIdr: split.atmIdr, remainderIdr: split.remainderIdr } : {}),
        feeMode: q.serviceFeeMode, servicePercent: q.servicePercent, quoteSnapshot: q,
        quoteExpiresAt: new Date(now.getTime() + validity * 1000), quoteVersion: sql`${orders.quoteVersion} + 1`, updatedAt: now,
      })
      .where(eq(orders.id, row.id))
      .returning();
    await tx.insert(orderEvents).values({ orderId: row.id, fromStatus: row.status, toStatus: "REQUOTE_REQUIRED", actor, note: `requoted v${row.quoteVersion}->v${row.quoteVersion + 1}: payout ${old.payoutIdr} -> ${q.payoutIdr} IDR at rate ${q.rate}`, createdAt: now });
    return toPublic(tx as unknown as Db, upd!, now);
  });
}

/** Operator-only: decrypt payout details. Callers must authorise and audit the read. */
export async function readPayoutDetails(db: Db, reference: string, key: Buffer): Promise<Record<string, unknown> | null> {
  const [row] = await db.select({ enc: orders.payoutDetailsEnc }).from(orders).where(eq(orders.reference, reference));
  if (!row) throw new OrderError("NOT_FOUND", "Order not found.");
  return row.enc ? decryptJson<Record<string, unknown>>(row.enc, key) : null;
}

export async function listOrders(db: Db, opts: { status?: OrderStatus; limit?: number; offset?: number } = {}) {
  const q = db.select().from(orders).orderBy(desc(orders.createdAt)).limit(Math.min(opts.limit ?? 50, 200)).offset(opts.offset ?? 0);
  return opts.status ? q.where(eq(orders.status, opts.status)) : q;
}

export async function orderHistory(db: Db, reference: string) {
  const [row] = await db.select({ id: orders.id }).from(orders).where(eq(orders.reference, reference));
  if (!row) throw new OrderError("NOT_FOUND", "Order not found.");
  return db.select().from(orderEvents).where(eq(orderEvents.orderId, row.id)).orderBy(orderEvents.id);
}

/** A signed-in customer's own orders, newest first. */
export async function listCustomerOrders(db: Db, customerId: string, limit = 50) {
  return db
    .select({ reference: orders.reference, status: orders.status, totalPayoutIdr: orders.payoutIdr, payoutMethod: orders.payoutMethod, createdAt: orders.createdAt })
    .from(orders)
    .where(eq(orders.customerId, customerId))
    .orderBy(desc(orders.createdAt))
    .limit(limit);
}
