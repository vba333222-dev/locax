import { and, desc, eq, gte, inArray, isNotNull, sql, type SQLWrapper } from "drizzle-orm";
import { audit } from "./admin";
import type { Db } from "./client";
import { canonicalTxHash, LATE_PAYMENT_DAYS, OrderError, recordDeposit, sameDecimal } from "./orders";
import { depositWatchState, incomingTransfers, networks, orders, type OrderStatus } from "./schema";

/** Standards the deposit watch can read. */
export const WATCHED_STANDARDS = ["TRC-20", "BEP-20"];
const DAY_MS = 86_400_000;

export type IncomingTransfer = typeof incomingTransfers.$inferSelect;
export type TransferStatus = "NEW" | "RECORDED" | "DISMISSED";

/** One USDT transfer as read from the chain. amountUsdt is rawValue / 10^decimals, as a plain decimal string. */
export type ChainTransfer = { txHash: string; logIndex: number; fromAddress: string; toAddress: string; amountUsdt: string; rawValue: string; decimals: number; blockTime: Date; blockNumber: number | null };
export type WatchTarget = { networkId: string; standard: string; address: string; minConfirmations: number };
export type OrderPick = { reference: string; status: OrderStatus; usdtToSend: string; createdAt: Date; customerName: string; customerContact: string };

/** Stores what the chain showed; reading the same range again changes nothing. Returns how many rows were new. */
export async function saveIncomingTransfers(db: Db, networkId: string, items: ChainTransfer[]): Promise<number> {
  if (!items.length) return 0;
  const rows = await db
    .insert(incomingTransfers)
    .values(items.map((i) => ({ ...i, networkId, txHash: canonicalTxHash(i.txHash) })))
    .onConflictDoNothing()
    .returning({ id: incomingTransfers.id });
  return rows.length;
}

/**
 * What to read: every enabled network's current address, plus the address of every order still open (or just expired)
 * from the last 30 days, because an order keeps the address it was created with even after the network's address changes.
 */
export async function watchTargets(db: Db, now: Date = new Date()): Promise<WatchTarget[]> {
  const cols = { networkId: networks.id, standard: networks.standard, minConfirmations: networks.minConfirmations };
  const current = await db.select({ ...cols, address: networks.depositAddress }).from(networks).where(and(eq(networks.enabled, true), inArray(networks.standard, WATCHED_STANDARDS), isNotNull(networks.depositAddress)));
  const open = await db
    .selectDistinct({ ...cols, address: orders.depositAddress })
    .from(orders)
    .innerJoin(networks, eq(orders.networkId, networks.id))
    .where(and(inArray(orders.status, ["PENDING_DEPOSIT", "EXPIRED"]), gte(orders.createdAt, new Date(now.getTime() - LATE_PAYMENT_DAYS * DAY_MS)), inArray(networks.standard, WATCHED_STANDARDS)));
  const out = new Map<string, WatchTarget>();
  for (const t of [...current, ...open]) out.set(`${t.networkId}\n${t.address}`, { ...t, address: t.address! });
  return [...out.values()].sort((a, b) => (a.networkId + a.address).localeCompare(b.networkId + b.address));
}

export async function getWatchState(db: Db, networkId: string, address: string) {
  const [row] = await db.select().from(depositWatchState).where(and(eq(depositWatchState.networkId, networkId), eq(depositWatchState.address, address)));
  return row ?? null;
}

/** Upsert; fields left out of the patch keep their stored value. */
export async function setWatchState(db: Db, networkId: string, address: string, patch: { state: "watching" | "error"; lastOkAt?: Date; lastError?: string | null; scannedToBlock?: number }): Promise<void> {
  const set = { state: patch.state, updatedAt: new Date(), ...(patch.lastOkAt !== undefined ? { lastOkAt: patch.lastOkAt } : {}), ...(patch.lastError !== undefined ? { lastError: patch.lastError } : {}), ...(patch.scannedToBlock !== undefined ? { scannedToBlock: patch.scannedToBlock } : {}) };
  await db.insert(depositWatchState).values({ networkId, address, ...set }).onConflictDoUpdate({ target: [depositWatchState.networkId, depositWatchState.address], set });
}

export async function listWatchStates(db: Db) {
  return db
    .select({ networkId: depositWatchState.networkId, address: depositWatchState.address, state: depositWatchState.state, lastOkAt: depositWatchState.lastOkAt, lastError: depositWatchState.lastError, updatedAt: depositWatchState.updatedAt })
    .from(depositWatchState)
    .orderBy(depositWatchState.networkId, depositWatchState.address);
}

/** Time of the newest transfer we hold for this address: where a catch-up read can start from. */
export async function latestBlockTime(db: Db, networkId: string, address: string): Promise<Date | null> {
  const [row] = await db.select({ t: sql<string | null>`max(${incomingTransfers.blockTime})` }).from(incomingTransfers).where(and(eq(incomingTransfers.networkId, networkId), eq(incomingTransfers.toAddress, address)));
  return row?.t ? new Date(row.t) : null;
}

/**
 * Whether an order can explain a transfer, by time and amount: placed in the day before it (any amount and status, so a second payment or
 * one on a cancelled order still counts), or still unpaid from the last 30 days and for this amount. "This amount" allows for an exchange
 * that rounded the decimals or took its fee (up to 2 USDT) out of it.
 */
const canExplain = (at: SQLWrapper, amount: SQLWrapper) => sql<boolean>`(${orders.createdAt} <= ${at} + interval '1 minute' and (${orders.createdAt} >= ${at} - interval '1 day' or (
  ${orders.createdAt} >= ${at} - ${sql.raw(`interval '${LATE_PAYMENT_DAYS} days'`)} and ${orders.status} in ('PENDING_DEPOSIT','EXPIRED','CANCELLED') and ${amount} between ${orders.usdtToSend} - 2 and ${orders.usdtToSend} + 0.01)))`;

/** True for a transfer some order to the same network and address can explain. The wallet's other income matches none and stays out of sight. */
export const fromLocaxOrder = sql<boolean>`exists (select 1 from ${orders} where ${orders.networkId} = ${incomingTransfers.networkId} and ${orders.depositAddress} = ${incomingTransfers.toAddress} and ${canExplain(incomingTransfers.blockTime, incomingTransfers.amountUsdt)})`;

export async function listIncomingTransfers(db: Db, opts: { status?: TransferStatus; locaxOnly?: boolean; limit?: number }): Promise<IncomingTransfer[]> {
  return db
    .select()
    .from(incomingTransfers)
    .where(and(opts.status ? eq(incomingTransfers.status, opts.status) : undefined, opts.locaxOnly ? fromLocaxOrder : undefined))
    .orderBy(desc(incomingTransfers.blockTime))
    .limit(opts.limit ?? 100);
}

/** New transfers that belong to LocaX orders: the admin's badge and banner. */
export async function countNewTransfers(db: Db): Promise<number> {
  const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(incomingTransfers).where(and(eq(incomingTransfers.status, "NEW"), fromLocaxOrder));
  return row?.n ?? 0;
}

export async function getIncomingTransfer(db: Db, id: string): Promise<IncomingTransfer | null> {
  const [row] = await db.select().from(incomingTransfers).where(eq(incomingTransfers.id, id));
  return row ?? null;
}

/** Orders this transfer could be paying: same network and address, open or expired, and able to explain it. Equal amounts come first. */
export async function suggestOrders(db: Db, t: IncomingTransfer): Promise<{ matches: OrderPick[]; others: OrderPick[] }> {
  const rows: OrderPick[] = await db
    .select({ reference: orders.reference, status: orders.status, usdtToSend: orders.usdtToSend, createdAt: orders.createdAt, customerName: orders.customerName, customerContact: orders.customerContact })
    .from(orders)
    .where(and(eq(orders.networkId, t.networkId), eq(orders.depositAddress, t.toAddress), inArray(orders.status, ["PENDING_DEPOSIT", "EXPIRED"]), canExplain(sql`${t.blockTime.toISOString()}::timestamptz`, sql`${t.amountUsdt}::numeric`)))
    .orderBy(sql`${orders.usdtToSend} = ${t.amountUsdt}::numeric desc`, desc(orders.createdAt))
    .limit(20);
  return { matches: rows.filter((o) => sameDecimal(o.usdtToSend, t.amountUsdt)), others: rows.filter((o) => !sameDecimal(o.usdtToSend, t.amountUsdt)) };
}

/** Locks the transfer and requires it to be NEW: the lock is what makes "recorded once" hold under concurrency. */
async function lockNew(tx: Parameters<Parameters<Db["transaction"]>[0]>[0], id: string): Promise<IncomingTransfer> {
  const [t] = await tx.select().from(incomingTransfers).where(eq(incomingTransfers.id, id)).for("update");
  if (!t) throw new OrderError("NOT_FOUND", "Transfer not found.");
  if (t.status !== "NEW") throw new OrderError("CONFLICT", "This transfer was already handled.");
  return t;
}

/** The admin confirmed this transfer pays this order. Everything the chain gave us (hash, amount, time) is used as is. */
export async function recordTransferDeposit(db: Db, transferId: string, reference: string, actor: string, opts: { rateIdr?: string | null; now?: Date } = {}): Promise<OrderStatus> {
  const now = opts.now ?? new Date();
  return db.transaction(async (tx) => {
    const t = await lockNew(tx, transferId);
    const [o] = await tx.select({ id: orders.id, networkId: orders.networkId, depositAddress: orders.depositAddress }).from(orders).where(eq(orders.reference, reference));
    if (!o) throw new OrderError("NOT_FOUND", "Order not found.");
    if (o.networkId !== t.networkId || o.depositAddress !== t.toAddress) throw new OrderError("INVALID_INPUT", "This transfer went to a different network or address than the order's.");
    const status = await recordDeposit(tx as unknown as Db, reference, { txHash: t.txHash, amountUsdt: t.amountUsdt, actor, rateIdr: opts.rateIdr ?? null, receivedAt: t.blockTime }, now);
    await tx.update(incomingTransfers).set({ status: "RECORDED", orderId: o.id, handledBy: actor, handledAt: now }).where(eq(incomingTransfers.id, t.id));
    await audit(tx as unknown as Db, actor, "deposit.record", reference, { transferId: t.id, txHash: t.txHash });
    return status;
  });
}

/** Not a customer deposit (a test, a refund, someone else's): set aside with a reason. */
export async function dismissTransfer(db: Db, transferId: string, actor: string, note: string, now: Date = new Date()): Promise<void> {
  if (note.trim().length < 3) throw new OrderError("INVALID_INPUT", "A reason is required.");
  await db.transaction(async (tx) => {
    const t = await lockNew(tx, transferId);
    await tx.update(incomingTransfers).set({ status: "DISMISSED", note: note.trim(), handledBy: actor, handledAt: now }).where(eq(incomingTransfers.id, t.id));
    await audit(tx as unknown as Db, actor, "deposit.dismiss", t.id, { txHash: t.txHash, note: note.trim() });
  });
}

/** Undo a dismissal made by mistake: back to NEW with a reason; the old dismissal note is kept inside the new one. */
export async function reopenTransfer(db: Db, transferId: string, actor: string, note: string, now: Date = new Date()): Promise<void> {
  const reason = note.trim();
  if (reason.length < 3) throw new OrderError("INVALID_INPUT", "A reason is required.");
  await db.transaction(async (tx) => {
    const [t] = await tx.select().from(incomingTransfers).where(eq(incomingTransfers.id, transferId)).for("update");
    if (!t) throw new OrderError("NOT_FOUND", "Transfer not found.");
    if (t.status !== "DISMISSED") throw new OrderError("CONFLICT", "Only a dismissed transfer can be reopened.");
    await tx.update(incomingTransfers).set({ status: "NEW", note: `reopened: ${reason} (was: ${t.note ?? ""})`, handledBy: null, handledAt: null }).where(eq(incomingTransfers.id, t.id));
    await audit(tx as unknown as Db, actor, "deposit.reopen", t.id, { txHash: t.txHash, note: reason, was: t.note, at: now.toISOString() });
  });
}
