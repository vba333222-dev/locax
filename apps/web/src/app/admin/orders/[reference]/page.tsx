import clsx from "clsx";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { and, eq as eqOp } from "drizzle-orm";
import { balanceEntries, can, customers, expireDueOrders, listIncomingTransfers, networks, orderHistory, orders, suggestOrders, TRANSITIONS, type IncomingTransfer, type OrderStatus } from "@locax/db";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/server/admin";
import { explorerTxUrl } from "../../deposits/explorer";
import { recordTransferAction, requoteAction, transitionAction } from "../../actions";
import { ago, btnCls, btnDangerCls, btnGhostCls, Field, Flash, inputCls, METHOD_LABEL, money, usdt, Panel, STATUS_LABEL, StatusBadge, when } from "../../_ui";
import { ConfirmSubmit, CopyButton } from "./Client";
import { RevealPayout } from "./RevealPayout";

export const metadata = { title: "Order" };

const REF = /^LX-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/;
const DANGER: OrderStatus[] = ["REJECTED", "CANCELLED"];
const FORWARD: OrderStatus[] = ["UNDER_REVIEW", "APPROVED", "PAYING_OUT", "COMPLETED"];

/** What the operator does next, in one line per status. */
const NEXT: Record<OrderStatus, string> = {
  PENDING_DEPOSIT: "Wait for the deposit to show under Incoming USDT, check the amount and the customer, then record it with one click.",
  DEPOSIT_RECEIVED: "The deposit is recorded. Check the customer and the payout details, then move the order to review or approve it.",
  UNDER_REVIEW: "Finish your checks. Approve when everything matches, or reject and refund.",
  REQUOTE_REQUIRED: "The deposit arrived after the quote expired. Contact the customer, then issue a new quote at the current rate.",
  APPROVED: "Prepare the payout. Mark it as paying out when the money is on its way.",
  PAYING_OUT: "When the customer has the IDR, mark the order completed.",
  COMPLETED: "Done. Nothing left to do.",
  REJECTED: "Refund any USDT received to the customer, then mark the order refunded.",
  REFUNDED: "Closed. The USDT went back to the customer.",
  EXPIRED: "The quote ran out before a deposit. If a deposit still arrives, record it: the order moves to a new quote.",
  CANCELLED: "Cancelled. No action needed.",
};

const trim = (n: string) => n.replace(/\.?0+$/, "");

export default async function OrderDetail({ params, searchParams }: { params: Promise<{ reference: string }>; searchParams: Promise<{ msg?: string; err?: string }> }) {
  const { user, db } = await requireAdmin("orders.read");
  const { reference } = await params;
  const sp = await searchParams;
  if (!REF.test(reference)) notFound();
  await expireDueOrders(db);
  const [o] = await db.select().from(orders).where(eq(orders.reference, reference));
  if (!o) notFound();
  const [history, [cust], credited] = await Promise.all([
    orderHistory(db, reference),
    o.customerId ? db.select({ id: customers.id, email: customers.email }).from(customers).where(eqOp(customers.id, o.customerId)) : Promise.resolve([]),
    db.select({ id: balanceEntries.id }).from(balanceEntries).where(and(eqOp(balanceEntries.orderId, o.id), eqOp(balanceEntries.kind, "atm_remainder"))).then((r) => r.length > 0),
  ]);
  const status = o.status as OrderStatus;
  // NEW chain transfers to this order's address that this order could be the answer for
  const awaitingDeposit = status === "PENDING_DEPOSIT" || status === "EXPIRED";
  const incoming = awaitingDeposit
    ? (await Promise.all(
        (await listIncomingTransfers(db, { status: "NEW", locaxOnly: true, limit: 100 }))
          .filter((t) => t.networkId === o.networkId && t.toAddress === o.depositAddress)
          .map(async (t) => {
            const p = await suggestOrders(db, t);
            return [...p.matches, ...p.others].some((x) => x.reference === o.reference) ? t : null;
          }),
      )).filter((t): t is IncomingTransfer => t !== null)
    : [];
  const [net] = awaitingDeposit ? await db.select({ standard: networks.standard }).from(networks).where(eq(networks.id, o.networkId)) : [];
  const canWrite = can(user.role, "orders.write");
  const next = TRANSITIONS[status].filter((s) => s !== "DEPOSIT_RECEIVED");
  const hasActions = canWrite && (status === "REQUOTE_REQUIRED" || next.length > 0);

  return (
    <>
      <Link href="/admin/orders" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-mist-300 transition-colors hover:text-mist-50">
        <ArrowLeft aria-hidden className="size-4" /> Orders
      </Link>
      <Flash msg={sp.msg} err={sp.err} />

      <header className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-3">
        <h1 className="font-mono text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-tight text-mist-50" data-testid="admin-order-ref">{o.reference}</h1>
        <StatusBadge status={status} testId="admin-order-status" />
        <span className="text-sm text-mist-300" title={when(o.createdAt)}>created {ago(o.createdAt)}</span>
      </header>

      <div className="mb-5 rounded-[1.5rem] bg-ember-500/[0.07] p-5 ring-1 ring-inset ring-ember-500/30 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ember-300">Next step</p>
        <p className="mt-1.5 max-w-3xl text-pretty text-mist-50">{NEXT[status]}</p>
      </div>

      {awaitingDeposit && (
        <Panel title="Incoming USDT" actions={<Link href="/admin/deposits" className="draw-link text-sm font-semibold text-ember-300">All deposits</Link>} className="mb-5">
          {incoming.length === 0 ? (
            <p data-testid="order-no-incoming" className="text-sm text-mist-300">No incoming USDT for this order yet. New transfers appear on Deposits within a minute.</p>
          ) : (
            <ul className="grid gap-3">
              {incoming.map((t) => {
                const url = net ? explorerTxUrl(net.standard, t.txHash) : null;
                return (
                  <li key={t.id} data-testid="order-incoming" className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span className="font-dusk-display text-lg font-semibold tabular-nums text-mist-50">{usdt(t.amountUsdt)} USDT</span>
                    <span className="text-sm text-mist-200">{o.networkId.toUpperCase()}</span>
                    <span className="text-sm text-mist-300">{when(t.blockTime)}</span>
                    {url && (
                      <a href={url} target="_blank" rel="noopener noreferrer" className="draw-link inline-flex items-center gap-1 text-sm font-semibold text-ember-300">
                        Explorer <ExternalLink aria-hidden className="size-3.5" />
                      </a>
                    )}
                    {canWrite && (
                      <form action={recordTransferAction}>
                        <input type="hidden" name="transferId" value={t.id} />
                        <button name="reference" value={o.reference} className={btnCls}>Record for {o.reference}</button>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-3 text-xs text-mist-300">A deposit after expiry moves the order to a new quote.</p>
        </Panel>
      )}

      {hasActions && (
        <Panel title="Actions" className="mb-5">
          <div className="grid gap-6">
            {status === "REQUOTE_REQUIRED" && (
              <form action={requoteAction}>
                <input type="hidden" name="reference" value={o.reference} />
                <button className={btnCls}>Issue new quote at the current rate</button>
                <p className="mt-2 text-xs text-mist-300">Needs a fresh market rate. The customer sees the new quote only after this, and the change is logged.</p>
              </form>
            )}
            {next.length > 0 && (
              <form action={transitionAction} className="grid gap-4">
                <input type="hidden" name="reference" value={o.reference} />
                <Field label="Note (optional)" hint="Saved in the history, e.g. why you rejected or how you paid out."><input name="note" maxLength={500} className={inputCls} /></Field>
                <div className="flex flex-wrap gap-2.5">
                  {next.map((s) =>
                    DANGER.includes(s) ? (
                      <ConfirmSubmit key={s} name="to" value={s} className={btnDangerCls} confirm={`Click again to mark ${STATUS_LABEL[s].toLowerCase()}`}>
                        Mark {STATUS_LABEL[s]}
                      </ConfirmSubmit>
                    ) : (
                      <button key={s} name="to" value={s} className={FORWARD.includes(s) && s === next.find((x) => FORWARD.includes(x)) ? btnCls : btnGhostCls}>
                        Mark {STATUS_LABEL[s]}
                      </button>
                    ),
                  )}
                </div>
              </form>
            )}
          </div>
        </Panel>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Customer and payout">
          <dl className="divide-y divide-mist-50/[0.07]">
            <Row k="Name" v={o.customerName} />
            <Row k="Contact" v={o.customerContact} />
            {cust && (
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-sm text-mist-300">Account</dt>
                <dd className="min-w-0 break-all text-right"><Link href={`/admin/customers/${cust.id}`} className="text-ember-300 hover:underline">{cust.email}</Link></dd>
              </div>
            )}
            <Row k="Payout method" v={`${METHOD_LABEL[o.payoutMethod] ?? o.payoutMethod}${o.locationSlug ? ` · ${o.locationSlug}` : ""}`} />
            <Row k="Payout" v={`Rp${money(o.payoutIdr)}`} strong />
            {o.atmIdr !== null && o.remainderIdr !== null && (
              <Row k="ATM split" v={`ATM Rp${money(o.atmIdr)} · remainder Rp${money(o.remainderIdr)} → balance (${credited ? "credited" : "on completion"})`} />
            )}
            {o.courierFeeIdr !== "0" && <Row k="Courier fee (separate)" v={`Rp${money(o.courierFeeIdr)}`} />}
          </dl>
          {can(user.role, "payout.read") && <div className="mt-5"><RevealPayout reference={o.reference} /></div>}
        </Panel>

        <Panel title="Deposit">
          <dl className="divide-y divide-mist-50/[0.07]">
            <Row k="Network" v={o.networkId.toUpperCase()} />
            <Row k="USDT to send" v={trim(o.usdtToSend)} strong />
            <div className="py-3">
              <dt className="flex items-center justify-between gap-3 text-sm text-mist-300">
                Deposit address <CopyButton value={o.depositAddress} label="Copy" />
              </dt>
              <dd className="mt-2 break-all rounded-xl bg-night-950 p-3 font-mono text-sm text-mist-100 ring-1 ring-inset ring-mist-50/10">{o.depositAddress}</dd>
            </div>
            <Row k="Deposit tx" v={o.depositTxHash ?? "–"} mono />
            <Row k="Received USDT" v={o.depositReceivedUsdt ? trim(o.depositReceivedUsdt) : "–"} />
          </dl>
        </Panel>

        <Panel title={`Locked quote · v${o.quoteVersion}`} description={`Expires ${when(o.quoteExpiresAt)}`}>
          <dl className="divide-y divide-mist-50/[0.07]">
            <Row k="Rate" v={`Rp${money(trim(o.rateIdr).split(".")[0]!)} · ${o.rateSource}, ${o.rateTransport}, ${o.rateBasis}`} />
            <Row k="Converted (gross)" v={`Rp${money(o.grossIdr)}`} />
            {o.spreadIdr !== "0" && <Row k={`Rate spread (${trim(o.spreadPercent)}%)`} v={`Rp${money(o.spreadIdr)}`} />}
            <Row k={`Service fee (${o.feeMode}${o.servicePercent ? ` ${trim(o.servicePercent)}%` : ""})`} v={`Rp${money(o.serviceFeeIdr)}`} />
            <Row k="Network fee" v={`Rp${money(o.networkFeeIdr)}`} />
            {o.promoCode && <Row k={`Promo · ${o.promoTitle} (${o.promoCode})`} v={`+Rp${money(o.promoIdr)}`} />}
            {o.balanceUsedIdr !== "0" && <Row k="Customer balance used" v={`+Rp${money(o.balanceUsedIdr)}`} />}
            <Row k="Payout" v={`Rp${money(o.payoutIdr)}`} strong />
          </dl>
        </Panel>

        <Panel title="History">
          <ol className="relative grid gap-4 border-l border-mist-50/10 pl-5 text-sm" data-testid="order-history">
            {history.map((e) => (
              <li key={e.id} className="relative">
                <span aria-hidden className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full bg-ember-500 ring-4 ring-night-900" />
                <p className="font-medium text-mist-50">
                  {e.fromStatus ?? "created"} → {e.toStatus}
                </p>
                <p className="mt-0.5 text-mist-300">
                  {e.actor} · <span title={when(e.createdAt)}>{ago(e.createdAt)}</span>
                </p>
                {e.note && <p className="mt-1 rounded-lg bg-night-950 px-3 py-2 text-mist-200">{e.note}</p>}
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </>
  );
}

function Row({ k, v, strong, mono }: { k: string; v: string; strong?: boolean; mono?: boolean }) {
  // long machine values (hashes) read better under their label than squeezed beside it
  if (mono && v.length > 24)
    return (
      <div className="py-3">
        <dt className="text-sm text-mist-300">{k}</dt>
        <dd className="mt-1.5 break-all font-mono text-sm text-mist-100">{v}</dd>
      </div>
    );
  return (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt className="text-sm text-mist-300">{k}</dt>
      <dd className={clsx("min-w-0 break-all text-right tabular-nums", strong ? "font-dusk-display text-lg font-semibold text-mist-50" : "text-mist-100", mono && "font-mono text-sm")}>{v}</dd>
    </div>
  );
}
