import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { can, expireDueOrders, orderHistory, orders, TRANSITIONS, type OrderStatus } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { depositAction, requoteAction, transitionAction } from "../../actions";
import { btnCls, btnDangerCls, btnGhostCls, Field, Flash, inputCls, money, Panel, when } from "../../_ui";
import { RevealPayout } from "./RevealPayout";

const REF = /^LX-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/;
const DANGER: OrderStatus[] = ["REJECTED", "CANCELLED"];

export default async function OrderDetail({ params, searchParams }: { params: Promise<{ reference: string }>; searchParams: Promise<{ msg?: string; err?: string }> }) {
  const { user, db } = await requireAdmin("orders.read");
  const { reference } = await params;
  const sp = await searchParams;
  if (!REF.test(reference)) notFound();
  await expireDueOrders(db);
  const [o] = await db.select().from(orders).where(eq(orders.reference, reference));
  if (!o) notFound();
  const history = await orderHistory(db, reference);
  const canWrite = can(user.role, "orders.write");
  const next = TRANSITIONS[o.status].filter((s) => s !== "DEPOSIT_RECEIVED");
  const canDeposit = canWrite && (o.status === "PENDING_DEPOSIT" || o.status === "EXPIRED");
  const row = (k: string, v: string) => <div className="flex justify-between gap-4 py-1.5"><dt className="font-semibold">{k}</dt><dd className="break-all text-right tabular-nums">{v}</dd></div>;

  return (
    <div className="space-y-6">
      <Flash msg={sp.msg} err={sp.err} />
      <div className="flex flex-wrap items-baseline gap-4">
        <h1 className="font-display text-3xl font-bold" data-testid="admin-order-ref">{o.reference}</h1>
        <span data-testid="admin-order-status" className="rounded-full bg-cypress-900 px-3 py-1 text-sm font-bold text-almond-200">{o.status}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={`Locked quote v${o.quoteVersion}`}>
          <dl className="divide-y divide-almond-400/60">
            {row("Rate", `${o.rateIdr.replace(/\.?0+$/, "")} (${o.rateSource}, ${o.rateTransport}, ${o.rateBasis})`)}
            {row("USDT to send", o.usdtToSend.replace(/\.?0+$/, ""))}
            {row("Converted (gross)", `Rp ${money(o.grossIdr)}`)}
            {row(`Service fee (${o.feeMode}${o.servicePercent ? ` ${o.servicePercent.replace(/\.?0+$/, "")}%` : ""})`, `Rp ${money(o.serviceFeeIdr)}`)}
            {row("Network fee", `Rp ${money(o.networkFeeIdr)}`)}
            {row("Payout", `Rp ${money(o.payoutIdr)}`)}
            {row("Courier fee (separate)", `Rp ${money(o.courierFeeIdr)}`)}
            {row("Quote expires", when(o.quoteExpiresAt))}
          </dl>
        </Panel>
        <Panel title="Customer and deposit">
          <dl className="divide-y divide-almond-400/60">
            {row("Name", o.customerName)}
            {row("Contact", o.customerContact)}
            {row("Network", o.networkId)}
            {row("Deposit address", o.depositAddress)}
            {row("Payout method", `${o.payoutMethod}${o.locationSlug ? ` (${o.locationSlug})` : ""}`)}
            {row("Deposit tx", o.depositTxHash ?? "-")}
            {row("Received USDT", o.depositReceivedUsdt?.replace(/\.?0+$/, "") ?? "-")}
            {row("Created", when(o.createdAt))}
          </dl>
          {can(user.role, "payout.read") && <div className="mt-4"><RevealPayout reference={o.reference} /></div>}
        </Panel>
      </div>

      {canWrite && (canDeposit || o.status === "REQUOTE_REQUIRED" || next.length > 0) && (
        <Panel title="Actions">
          {canDeposit && (
            <form action={depositAction} className="mb-6 grid gap-3 sm:grid-cols-[2fr_1fr_auto] sm:items-end">
              <input type="hidden" name="reference" value={o.reference} />
              <Field label="Deposit transaction hash"><input name="txHash" required className={inputCls} autoComplete="off" /></Field>
              <Field label="USDT received"><input name="amount" required inputMode="decimal" className={inputCls} /></Field>
              <button className={btnCls}>Record deposit</button>
              <p className="text-xs text-ink-muted sm:col-span-3">Verify the transaction on the blockchain explorer first: right network, right address, right amount, enough confirmations. A deposit after expiry moves the order to REQUOTE_REQUIRED.</p>
            </form>
          )}
          {o.status === "REQUOTE_REQUIRED" && (
            <form action={requoteAction} className="mb-6">
              <input type="hidden" name="reference" value={o.reference} />
              <button className={btnCls}>Issue new quote at the current rate</button>
              <p className="mt-2 text-xs text-ink-muted">Requires a fresh market rate. The customer-visible quote changes only here, and the change is logged. Contact the customer before continuing.</p>
            </form>
          )}
          {next.length > 0 && (
            <form action={transitionAction} className="flex flex-wrap items-end gap-3">
              <input type="hidden" name="reference" value={o.reference} />
              <Field label="Note (optional)"><input name="note" maxLength={500} className={inputCls} /></Field>
              {next.map((s) => (
                <button key={s} name="to" value={s} className={DANGER.includes(s) ? btnDangerCls : s === "COMPLETED" || s === "APPROVED" ? btnCls : btnGhostCls}>Mark {s}</button>
              ))}
            </form>
          )}
        </Panel>
      )}

      <Panel title="History">
        <ol className="space-y-2 text-sm" data-testid="order-history">
          {history.map((e) => (
            <li key={e.id} className="border-b border-almond-400/60 pb-2"><span className="font-semibold">{e.fromStatus ?? "created"} → {e.toStatus}</span> · {e.actor} · {when(e.createdAt)}{e.note && <span className="block text-ink-muted">{e.note}</span>}</li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}
