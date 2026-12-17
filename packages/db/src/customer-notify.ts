import { and, asc, eq, inArray, isNull } from "drizzle-orm";
import type { Db } from "./client";
import { baliTime, idr, MailRefused, OWNER_EMAIL, usdt, type Mail } from "./mail";
import { customers, networks, orderEvents, orders } from "./schema";

const ORDER_URL = "https://loca.exchange/en/order";
const isEmail = (s: string) => /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(s);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

type Order = typeof orders.$inferSelect;
type Content = { subject: string; title: string; lines: string[]; facts: [string, string][] };

/** What a status change means to the customer, or null when there is nothing to tell. Never the deposit address: that lives on the order page only. */
function content(e: typeof orderEvents.$inferSelect, o: Order, network: string, now: Date): Content | null {
  if (e.toStatus === "PENDING_DEPOSIT") {
    // asking for a payment the order can no longer take at this rate would cost the customer
    if (o.status !== "PENDING_DEPOSIT" || o.quoteExpiresAt <= now) return null;
    return {
      subject: `LocaX order ${o.reference} received`,
      title: "We received your order",
      lines: ["Open your order page for the deposit address, and send exactly the amount below. The last decimals identify your payment."],
      facts: [["Order", o.reference], ["Send exactly", usdt(o.usdtToSend)], ["Network", network], ["Send before", `${baliTime(o.quoteExpiresAt)} Bali time`], ["You receive", idr(o.payoutIdr)]],
    };
  }
  if (e.toStatus === "COMPLETED") {
    const split: [string, string][] = o.atmIdr && o.remainderIdr && o.remainderIdr !== "0" ? [["At the ATM", idr(o.atmIdr)], ["To your LocaX balance", idr(o.remainderIdr)]] : [];
    return { subject: `LocaX order ${o.reference} is paid out`, title: "Your payout is complete", lines: ["Thank you for using LocaX. If the money has not reached you, reply to this email."], facts: [["Order", o.reference], ["Payout", idr(o.payoutIdr)], ...split] };
  }
  // DEPOSIT_RECEIVED, or REQUOTE_REQUIRED straight from an unpaid order: the payment came late
  if (!o.depositReceivedUsdt || (e.toStatus === "REQUOTE_REQUIRED" && e.fromStatus !== "PENDING_DEPOSIT" && e.fromStatus !== "EXPIRED")) return null;
  const late = e.toStatus === "REQUOTE_REQUIRED";
  return {
    subject: `USDT received for LocaX order ${o.reference}`,
    title: "Your USDT has arrived",
    lines: [late ? "It arrived after the quote ended, so the old rate no longer applies. We will contact you with a new quote before paying out." : "We are checking your order now. You get another email when your payout is complete."],
    facts: [["Order", o.reference], ["Received", usdt(o.depositReceivedUsdt)], ["Network", network]],
  };
}

/** Same look as the sign-in code email. Inline styles only (email clients drop <style>). */
function render(c: Content, url: string): Pick<Mail, "text" | "html"> {
  const note = "LocaX never sends a deposit address by email or chat. Use only the one on your order page.";
  const row = (s: string, style: string) => `<tr><td colspan="2" style="${style}">${s}</td></tr>`;
  const html = `<!doctype html><html><body style="margin:0;background:#07090C;padding:32px 16px;font-family:Helvetica,Arial,sans-serif;color:#F4F1EA">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:480px;background:#0C1117;border-radius:20px;padding:32px" cellpadding="0" cellspacing="0">
${row('Loca<span style="color:#FF8A3D">X</span>', "font-size:20px;font-weight:700;letter-spacing:-0.01em")}
${row(esc(c.title), "padding-top:24px;font-size:24px;font-weight:700;color:#F4F1EA")}
${c.lines.map((l) => row(esc(l), "padding:12px 0;font-size:16px;line-height:1.5;color:#C9C4B8")).join("\n")}
${c.facts.map(([k, v]) => `<tr><td style="padding:8px 16px 8px 0;font-size:14px;color:#9E9A90">${esc(k)}</td><td align="right" style="padding:8px 0;font-size:16px;font-weight:700;color:#F4F1EA">${esc(v)}</td></tr>`).join("\n")}
${row(`<a href="${esc(url)}" style="display:inline-block;background:#FF8A3D;color:#07090C;font-weight:700;text-decoration:none;border-radius:999px;padding:14px 24px">Open your order</a>`, "padding-top:24px;font-size:16px")}
${row(esc(note), "padding-top:24px;font-size:13px;line-height:1.5;color:#9E9A90")}
</table></td></tr></table></body></html>`;
  return { html, text: [c.title, "", ...c.lines, "", ...c.facts.map(([k, v]) => `${k}: ${v}`), "", `Your order: ${url}`, "", note].join("\n") };
}

/**
 * Emails customers about their order: received, USDT received, payout complete. Goes to the contact they typed if it is an email, else to
 * their account's. Every event is marked once handled; a failure worth retrying stops the run, and the next one picks up from there.
 */
export async function notifyCustomers(db: Db, send: (m: Mail) => Promise<void>, now: Date = new Date()): Promise<number> {
  const rows = await db
    .select({ event: orderEvents, order: orders, network: networks.label, account: customers.email })
    .from(orderEvents)
    .innerJoin(orders, eq(orderEvents.orderId, orders.id))
    .innerJoin(networks, eq(orders.networkId, networks.id))
    .leftJoin(customers, eq(orders.customerId, customers.id))
    .where(and(isNull(orderEvents.customerNotifiedAt), inArray(orderEvents.toStatus, ["PENDING_DEPOSIT", "DEPOSIT_RECEIVED", "REQUOTE_REQUIRED", "COMPLETED"])))
    .orderBy(asc(orderEvents.id));
  let sent = 0;
  for (const { event, order, network, account } of rows) {
    const to = isEmail(order.customerContact) ? order.customerContact : account;
    const c = to ? content(event, order, network, now) : null;
    if (to && c) {
      try {
        await send({ key: `event/${event.id}`, to, replyTo: OWNER_EMAIL, subject: c.subject, ...render(c, `${ORDER_URL}/${order.reference}`) });
        sent++;
      } catch (e) {
        if (!(e instanceof MailRefused)) throw e;
        console.warn(JSON.stringify({ level: "warn", msg: "customer email refused", order: order.reference, error: e.message }));
      }
    }
    await db.update(orderEvents).set({ customerNotifiedAt: new Date() }).where(eq(orderEvents.id, event.id));
  }
  return sent;
}
