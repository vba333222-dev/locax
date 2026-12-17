import { and, asc, eq, gte, isNull } from "drizzle-orm";
import type { Db } from "./client";
import { fromLocaxOrder, suggestOrders, type IncomingTransfer } from "./deposits";
import { baliTime, idr, OWNER_EMAIL, usdt, type Mail } from "./mail";
import { customers, incomingTransfers, networks, orders, withdrawals } from "./schema";

const ADMIN_URL = "https://control.loca.exchange/admin";
/** Deposit addresses are public and attract dust spam; smaller transfers still show in Admin > Deposits. */
const MIN_USDT = "1";

const wita = (d: Date) => `${baliTime(d)} WITA`;

/** Who this transfer can be from, and whether the owner must check by hand. An equal amount is evidence, not proof: the address is shared. */
async function verify(db: Db, t: IncomingTransfer): Promise<{ check: boolean; lines: string[] }> {
  if (t.status !== "NEW") return { check: false, lines: ["Already handled in Admin."] };
  const { matches, others } = await suggestOrders(db, t);
  const list = (matches.length ? matches : others).map((o) => `- ${o.reference}: ${o.customerName}, ${o.customerContact}, ${usdt(o.usdtToSend)}, placed ${wita(o.createdAt)}`);
  if (matches.length === 1) return { check: false, lines: ["MATCH: one open order has exactly this amount.", ...list] };
  if (matches.length) return { check: true, lines: [`CHECK: ${matches.length} open orders have this same amount. Ask each customer for their transaction hash before confirming.`, ...list] };
  if (others.length) return { check: true, lines: ["CHECK: no open order has this amount. Open orders at that time:", ...list] };
  return { check: true, lines: ["CHECK: no order is waiting for this. It may be a second payment, or for a cancelled order."] };
}

/**
 * Emails the owner about every order, every incoming transfer for one, and every withdrawal request not announced yet, and marks each one once its email is accepted.
 * Stops at the first failure (key, quota or network: the next would fail too); the next run picks up from there.
 */
export async function notifyOwner(db: Db, send: (m: Mail) => Promise<void>): Promise<number> {
  let sent = 0;

  const newOrders = await db.select({ order: orders, network: networks.label }).from(orders).innerJoin(networks, eq(orders.networkId, networks.id)).where(isNull(orders.ownerNotifiedAt)).orderBy(asc(orders.createdAt));
  for (const { order: o, network } of newOrders) {
    await send({
      key: `order/${o.id}`,
      to: OWNER_EMAIL,
      subject: `New order ${o.reference}: ${usdt(o.usdtToSend)}`,
      text: [
        "A customer placed an order on LocaX.",
        "",
        `Order: ${o.reference}`,
        `Customer: ${o.customerName}`,
        `Contact: ${o.customerContact}`,
        `To receive: ${usdt(o.usdtToSend)} (${network})`,
        `Payout: ${idr(o.payoutIdr)} (${o.payoutMethod})`,
        `Placed: ${wita(o.createdAt)}`,
        "",
        "The USDT has not arrived yet. You get another email when it does.",
        `${ADMIN_URL}/orders/${o.reference}`,
      ].join("\n"),
    });
    await db.update(orders).set({ ownerNotifiedAt: new Date() }).where(eq(orders.id, o.id));
    sent++;
  }

  const newTransfers = await db.select({ transfer: incomingTransfers, network: networks.label }).from(incomingTransfers).innerJoin(networks, eq(incomingTransfers.networkId, networks.id)).where(and(isNull(incomingTransfers.ownerNotifiedAt), gte(incomingTransfers.amountUsdt, MIN_USDT), fromLocaxOrder)).orderBy(asc(incomingTransfers.blockTime));
  for (const { transfer: t, network } of newTransfers) {
    const v = await verify(db, t);
    await send({
      key: `transfer/${t.id}`,
      to: OWNER_EMAIL,
      subject: `${v.check ? "CHECK: " : ""}USDT received: ${usdt(t.amountUsdt)}`,
      text: [
        "USDT arrived in the LocaX wallet.",
        "",
        `Amount: ${usdt(t.amountUsdt)} (${network})`,
        `Sent from wallet: ${t.fromAddress}`,
        `To LocaX wallet: ${t.toAddress}`,
        `Transaction: ${t.txHash}`,
        `Time: ${wita(t.blockTime)}`,
        "",
        ...v.lines,
        "",
        "Check it and confirm the order in Admin:",
        `${ADMIN_URL}/deposits`,
      ].join("\n"),
    });
    await db.update(incomingTransfers).set({ ownerNotifiedAt: new Date() }).where(eq(incomingTransfers.id, t.id));
    sent++;
  }

  const requests = await db.select({ w: withdrawals, email: customers.email }).from(withdrawals).innerJoin(customers, eq(withdrawals.customerId, customers.id)).where(isNull(withdrawals.ownerNotifiedAt)).orderBy(asc(withdrawals.createdAt));
  for (const { w, email } of requests) {
    await send({
      key: `withdrawal/${w.id}`,
      to: OWNER_EMAIL,
      subject: `Withdrawal request: ${idr(w.amountIdr)}`,
      text: ["A customer asked to withdraw their LocaX balance.", "", `Customer: ${email}`, `Amount: ${idr(w.amountIdr)} (${w.method})`, `Requested: ${wita(w.createdAt)}`, "", "The account to pay is in Admin:", `${ADMIN_URL}/withdrawals`].join("\n"),
    });
    await db.update(withdrawals).set({ ownerNotifiedAt: new Date() }).where(eq(withdrawals.id, w.id));
    sent++;
  }
  return sent;
}
