import { desc, eq, inArray } from "drizzle-orm";
import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { can, countNewTransfers, incomingTransfers, listIncomingTransfers, listWatchStates, networks, orders, suggestOrders, type IncomingTransfer } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { ago, btnCls, btnGhostCls, Field, Flash, inputCls, money, usdt, PageTitle, Panel, selectCls, STATUS_LABEL, when } from "../_ui";
import { dismissTransferAction, lookupTransferAction, recordTransferAction, reopenTransferAction } from "../actions";
import { explorerTxUrl } from "./explorer";

export const metadata = { title: "Deposits" };

const short = (a: string) => (a.length > 12 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a);

export default async function DepositsPage({ searchParams }: { searchParams: Promise<{ msg?: string; err?: string }> }) {
  const { user, db } = await requireAdmin("orders.read");
  const sp = await searchParams;
  const canAct = can(user.role, "orders.write");
  const [nets, states, fresh, newCount, handled] = await Promise.all([
    db.select({ id: networks.id, label: networks.label, standard: networks.standard }).from(networks),
    listWatchStates(db),
    listIncomingTransfers(db, { status: "NEW", locaxOnly: true, limit: 100 }),
    countNewTransfers(db),
    db
      .select({ t: incomingTransfers, reference: orders.reference })
      .from(incomingTransfers)
      .leftJoin(orders, eq(orders.id, incomingTransfers.orderId))
      .where(inArray(incomingTransfers.status, ["RECORDED", "DISMISSED"]))
      .orderBy(desc(incomingTransfers.handledAt))
      .limit(30),
  ]);
  const net = new Map(nets.map((n) => [n.id, n]));
  const suggestions = new Map(await Promise.all(fresh.map(async (t) => [t.id, await suggestOrders(db, t)] as const)));

  return (
    <>
      <Flash err={sp.err} msg={sp.msg} />
      <PageTitle title="Deposits" sub="USDT transfers that can belong to a LocaX order, late payments up to 30 days included. Confirm which order each belongs to, or dismiss it. Other transfers to the wallet are not shown." />

      <Panel title="Monitoring" className="mb-5">
        {states.length === 0 ? (
          <p className="text-sm text-mist-300">No address is being watched yet.</p>
        ) : (
          <ul className="grid gap-2.5">
            {states.map((s) => (
              <li key={`${s.networkId}:${s.address}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <span className="font-medium text-mist-50">{net.get(s.networkId)?.label ?? s.networkId}</span>
                <span className="font-mono text-mist-300" title={s.address}>{short(s.address)}</span>
                <span className={s.state === "watching" ? "font-semibold text-dusk-300" : "font-semibold text-[#FF9A8F]"}>{s.state === "watching" ? "Watching" : "Error"}</span>
                <span className="text-mist-300">{s.lastOkAt ? `last read ${ago(s.lastOkAt)}` : "not read yet"}</span>
                {s.lastError && <span className="min-w-0 break-words text-xs text-[#FF9A8F]">{s.lastError}</span>}
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="New" description={newCount > fresh.length ? `Showing the newest ${fresh.length} of ${newCount}.` : undefined} className="mb-5">
        {fresh.length === 0 ? (
          <p data-testid="deposits-empty" className="text-sm text-mist-300">Nothing waiting. New transfers appear here within a minute of confirming on the chain.</p>
        ) : (
          <ul className="grid gap-4">
            {fresh.map((t) => (
              <TransferRow key={t.id} t={t} network={net.get(t.networkId)} picks={suggestions.get(t.id)!} canAct={canAct} />
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Recently handled" className="mb-5">
        {handled.length === 0 ? (
          <p className="text-sm text-mist-300">Nothing handled yet.</p>
        ) : (
          <ul className="divide-y divide-mist-50/10 text-sm">
            {handled.map(({ t, reference }) => (
              <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
                <span className="font-semibold tabular-nums text-mist-50">{usdt(t.amountUsdt)} USDT</span>
                <span className="text-mist-300">{net.get(t.networkId)?.label ?? t.networkId}</span>
                <span className="text-mist-300">{when(t.blockTime)}</span>
                {t.status === "RECORDED" && reference ? (
                  <Link href={`/admin/orders/${reference}`} className="draw-link font-mono font-semibold text-ember-300">Recorded on {reference}</Link>
                ) : (
                  <span className="min-w-0 break-words text-mist-200">Dismissed: {t.note}</span>
                )}
                <span className="text-xs text-mist-300">{t.handledBy}{t.handledAt ? `, ${ago(t.handledAt)}` : ""}</span>
                {canAct && t.status === "DISMISSED" && (
                  <form action={reopenTransferAction} className="flex w-full flex-wrap items-end gap-3">
                    <input type="hidden" name="transferId" value={t.id} />
                    <Field label="Dismissed by mistake? Reason" className="min-w-0 flex-1 basis-64">
                      <input name="note" required minLength={3} maxLength={500} autoComplete="off" placeholder="e.g. it was the customer's payment" className={inputCls} />
                    </Field>
                    <button className={btnGhostCls}>Reopen</button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {canAct && (
        <Panel title="Look up a transaction" description="Paste a transaction hash. Only the hash is used as a pointer: the amount, sender and time are read from the chain.">
          <form action={lookupTransferAction} className="flex flex-wrap items-end gap-3">
            <Field label="Transaction hash" className="min-w-0 flex-1 basis-80">
              <input name="txHash" required autoComplete="off" spellCheck={false} placeholder="0x… or 64 hex characters" className={`${inputCls} font-mono`} />
            </Field>
            <button className={btnGhostCls}>Look up</button>
          </form>
        </Panel>
      )}
    </>
  );
}

type Picks = Awaited<ReturnType<typeof suggestOrders>>;

function TransferRow({ t, network, picks, canAct }: { t: IncomingTransfer; network?: { label: string; standard: string }; picks: Picks; canAct: boolean }) {
  const url = network ? explorerTxUrl(network.standard, t.txHash) : null;
  return (
    <li data-testid="transfer-row" className="rounded-2xl p-4 ring-1 ring-inset ring-mist-50/10">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="font-dusk-display text-xl font-semibold tabular-nums text-mist-50">{usdt(t.amountUsdt)} USDT</span>
        <span className="text-sm text-mist-200">{network?.label ?? t.networkId}</span>
        <span className="text-sm text-mist-300">{when(t.blockTime)}</span>
        <span className="font-mono text-sm text-mist-300" title={t.fromAddress}>from {short(t.fromAddress)}</span>
        {t.note && <span className="min-w-0 break-words text-sm text-mist-200">{t.note}</span>}
        {url && (
          <a href={url} target="_blank" rel="noopener noreferrer" className="draw-link inline-flex items-center gap-1 text-sm font-semibold text-ember-300">
            Explorer <ExternalLink aria-hidden className="size-3.5" />
          </a>
        )}
      </div>

      {canAct && (
        <div className="mt-4 grid gap-4">
          {picks.matches.length > 0 && (
            <div>
              {picks.matches.length > 1 && <p className="mb-2 text-sm font-medium text-ember-300">Same amount on {picks.matches.length} orders: check the customer before choosing.</p>}
              <ul className="grid gap-2">
                {picks.matches.map((o) => (
                  <li key={o.reference}>
                    <form action={recordTransferAction} className="flex flex-wrap items-center gap-3">
                      <input type="hidden" name="transferId" value={t.id} />
                      <button name="reference" value={o.reference} className={btnCls}>Record for {o.reference}</button>
                      <span className="text-sm text-mist-300">{o.customerName} · {usdt(o.usdtToSend)} USDT · {STATUS_LABEL[o.status]} · {when(o.createdAt)}</span>
                    </form>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {picks.others.length > 0 ? (
            <form action={recordTransferAction} className="flex flex-wrap items-end gap-3">
              <input type="hidden" name="transferId" value={t.id} />
              <Field label={picks.matches.length > 0 ? "Or another order" : "No order has this amount. Choose the order"} className="min-w-0 flex-1 basis-72">
                <select name="reference" required defaultValue="" className={selectCls}>
                  <option value="" disabled>Select an order…</option>
                  {picks.others.map((o) => (
                    <option key={o.reference} value={o.reference}>{o.reference} · {o.customerName} · {usdt(o.usdtToSend)} USDT · {STATUS_LABEL[o.status]}</option>
                  ))}
                </select>
              </Field>
              <button className={btnCls}>Record</button>
            </form>
          ) : (
            picks.matches.length === 0 && <p className="text-sm text-mist-300">No order is waiting for a deposit on this network.</p>
          )}

          <form action={dismissTransferAction} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="transferId" value={t.id} />
            <Field label="Not a customer deposit? Reason" className="min-w-0 flex-1 basis-64">
              <input name="note" required minLength={3} maxLength={500} autoComplete="off" placeholder="e.g. our own top-up" className={inputCls} />
            </Field>
            <button className={btnGhostCls}>Dismiss</button>
          </form>
        </div>
      )}
    </li>
  );
}
