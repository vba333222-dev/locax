import Decimal from "decimal.js";
import { and, asc, desc, eq, inArray, isNull, notInArray } from "drizzle-orm";
import { LOCK_MS, MAX_FAILED } from "./admin";
import type { Db } from "./client";
import { baliTime, idr, usdt, type Mail } from "./mail";
import { auditLog, customers, incomingTransfers, networks, orderEvents, orders, withdrawals } from "./schema";

const ADMIN_URL = "https://control.loca.exchange/admin";
const wita = (d: Date) => `${baliTime(d)} WITA`;
const SIGN_INS = ["login.ok", "login.lockout"];
/** Entries that change nothing, or that an order's own record already tells. Anything new is emailed unless it is added here. */
const QUIET = [...SIGN_INS, "login.fail", "deposit.lookup", "deposit.record", "payout.reveal", "withdrawal.reveal", "report.verify"];

/**
 * Emails whoever looks after the system, from outside the reach of the admin: sign-ins and lockouts, the full record of every order staff
 * changed, and every other change they made. Once it is in that inbox nobody using the admin can alter it. Returns how many went out.
 */
export async function notifyOps(db: Db, send: (m: Mail) => Promise<void>, to: string): Promise<number> {
  return (await signIns(db, send, to)) + (await orderRecords(db, send, to)) + (await otherChanges(db, send, to));
}

/** The admin is reachable from any network, so a sign-in from an unknown one must be noticed. */
async function signIns(db: Db, send: (m: Mail) => Promise<void>, to: string): Promise<number> {
  const rows = await db.select().from(auditLog).where(and(isNull(auditLog.alertedAt), inArray(auditLog.action, SIGN_INS))).orderBy(asc(auditLog.id));
  for (const r of rows) {
    const { ip, device } = (r.detail ?? {}) as { ip?: string; device?: string };
    const locked = r.action === "login.lockout";
    await send({
      key: `audit/${r.id}`,
      to,
      subject: `LocaX Admin ${locked ? "LOCKED" : "sign-in"}: ${r.actor}`,
      text: [
        locked ? `This account is locked for ${LOCK_MS / 60_000} minutes after ${MAX_FAILED} wrong tries.` : "Someone signed in to LocaX Admin.",
        "",
        `Account: ${r.actor}`,
        `Time: ${wita(r.createdAt)}`,
        `IP address: ${ip ?? "unknown"}`,
        `Device: ${device ?? "unknown"}`,
        "",
        "If this was not you or a colleague, change the password in Admin > Admins right away. That also ends every open session of the account.",
        `${ADMIN_URL}/audit`,
      ].join("\n"),
    });
    await db.update(auditLog).set({ alertedAt: new Date() }).where(eq(auditLog.id, r.id));
  }
  return rows.length;
}

async function orderRecords(db: Db, send: (m: Mail) => Promise<void>, to: string): Promise<number> {
  const fresh = await db.select({ id: orderEvents.id, orderId: orderEvents.orderId }).from(orderEvents).where(and(isNull(orderEvents.opsNotifiedAt), notInArray(orderEvents.actor, ["customer", "system"]))).orderBy(asc(orderEvents.id));
  const byOrder = new Map<string, number[]>();
  for (const e of fresh) byOrder.set(e.orderId, [...(byOrder.get(e.orderId) ?? []), e.id]);
  for (const [orderId, ids] of byOrder) {
    const [row] = await db.select({ o: orders, network: networks.label }).from(orders).innerJoin(networks, eq(orders.networkId, networks.id)).where(eq(orders.id, orderId));
    const { o, network } = row!;
    const [t] = await db.select().from(incomingTransfers).where(eq(incomingTransfers.orderId, orderId)).orderBy(desc(incomingTransfers.blockTime));
    const history = await db.select().from(orderEvents).where(eq(orderEvents.orderId, orderId)).orderBy(asc(orderEvents.id));
    const unpaid = ["PENDING_DEPOSIT", "EXPIRED", "CANCELLED"].includes(o.status);
    await send({
      key: `record/${ids.at(-1)}`,
      to,
      subject: `LocaX record ${o.reference}: ${o.status}`,
      text: [
        `Order: ${o.reference}`,
        `Status: ${o.status}`,
        `Customer: ${o.customerName}, ${o.customerContact}`,
        `Placed: ${wita(o.createdAt)}`,
        "",
        `To receive: ${usdt(o.usdtToSend)} (${network})`,
        `Received (as recorded): ${o.depositReceivedUsdt ? usdt(o.depositReceivedUsdt) : "nothing"}`,
        // read by the worker, not typed by anyone: the figure to compare the rest with
        `On the chain: ${t ? `${usdt(t.amountUsdt)} from ${t.fromAddress}, ${wita(t.blockTime)}` : unpaid ? "nothing" : "NO TRANSFER LINKED. Check why this order moved on."}`,
        ...(t ? [`Transaction: ${t.txHash}`] : []),
        "",
        `Rate: Rp ${new Decimal(o.rateIdr).toFixed()} (${o.rateSource}), quote v${o.quoteVersion}`,
        `Converted: ${idr(o.grossIdr)}`,
        `Spread: ${idr(o.spreadIdr)}`,
        `Service fee: ${idr(o.serviceFeeIdr)}`,
        `Network fee: ${idr(o.networkFeeIdr)}`,
        `Courier fee: ${idr(o.courierFeeIdr)}`,
        `Promo: ${idr(o.promoIdr)}${o.promoCode ? ` (${o.promoCode})` : ""}`,
        `From balance: ${idr(o.balanceUsedIdr)}`,
        `Payout: ${idr(o.payoutIdr)} (${o.payoutMethod})`,
        ...(o.atmIdr && o.remainderIdr ? [`At the ATM: ${idr(o.atmIdr)}, to the balance: ${idr(o.remainderIdr)}`] : []),
        "",
        "History:",
        ...history.map((e) => `- ${wita(e.createdAt)}: ${e.fromStatus ?? "new"} -> ${e.toStatus}, by ${e.actor}${e.note ? `: ${e.note}` : ""}`),
        "",
        `${ADMIN_URL}/orders/${o.reference}`,
      ].join("\n"),
    });
    await db.update(orderEvents).set({ opsNotifiedAt: new Date() }).where(inArray(orderEvents.id, ids));
  }
  return byOrder.size;
}

/** The target of an entry in words, when it is only an internal id. */
async function about(db: Db, action: string, target: string | null): Promise<string | null> {
  if (!target) return null;
  if (action === "deposit.dismiss" || action === "deposit.reopen") {
    const [t] = await db.select().from(incomingTransfers).where(eq(incomingTransfers.id, target));
    return t ? `${usdt(t.amountUsdt)} from ${t.fromAddress}, ${wita(t.blockTime)}` : target;
  }
  if (action === "balance.adjust") {
    const [c] = await db.select({ email: customers.email }).from(customers).where(eq(customers.id, target));
    return c?.email ?? target;
  }
  if (action.startsWith("withdrawal.")) {
    const [w] = await db.select({ email: customers.email, method: withdrawals.method }).from(withdrawals).innerJoin(customers, eq(withdrawals.customerId, customers.id)).where(eq(withdrawals.id, target));
    return w ? `${w.email} (${w.method})` : target;
  }
  return target;
}

async function otherChanges(db: Db, send: (m: Mail) => Promise<void>, to: string): Promise<number> {
  const rows = await db.select().from(auditLog).where(and(isNull(auditLog.alertedAt), notInArray(auditLog.action, QUIET))).orderBy(asc(auditLog.id));
  if (!rows.length) return 0;
  const address = rows.find((r) => r.action === "network.update" && (r.detail as { addressChanged?: boolean } | null)?.addressChanged);
  const lines: string[] = [];
  for (const r of rows) {
    const what = await about(db, r.action, r.target);
    lines.push(`${wita(r.createdAt)}: ${r.action}, by ${r.actor}`, ...(what ? [`  About: ${what}`] : []), ...(r.detail ? [`  Detail: ${JSON.stringify(r.detail)}`] : []), "");
  }
  await send({
    key: `changes/${rows.at(-1)!.id}`,
    to,
    subject: address ? `IMPORTANT: LocaX deposit address changed (${address.target})` : `LocaX changes: ${[...new Set(rows.map((r) => r.action))].join(", ")}`.slice(0, 150),
    text: [...(address ? ["Every new order on this network now asks customers to pay to the new address. Check with the owner that it is theirs.", ""] : []), ...lines, `${ADMIN_URL}/audit`].join("\n"),
  });
  await db.update(auditLog).set({ alertedAt: new Date() }).where(inArray(auditLog.id, rows.map((r) => r.id)));
  return 1;
}
