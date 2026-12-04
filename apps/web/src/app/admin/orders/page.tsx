import clsx from "clsx";
import { Search } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { expireDueOrders, listOrders, ORDER_STATUSES, type OrderStatus } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { ago, ATTENTION, btnGhostCls, inputCls, METHOD_LABEL, money, PageTitle, Panel, STATUS_LABEL, StatusBadge, when } from "../_ui";

export const metadata = { title: "Orders" };

const REF = /^LX-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/;
const PAGE = 50;
// the tabs operators reach for first; every other status stays one select away
const TABS: (OrderStatus | undefined)[] = [undefined, ...ATTENTION, "PENDING_DEPOSIT", "COMPLETED"];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; page?: string; q?: string }> }) {
  const { db } = await requireAdmin("orders.read");
  const sp = await searchParams;
  // a pasted reference goes straight to its order: matching a deposit to an order is the most common lookup
  const q = sp.q?.trim().toUpperCase();
  if (q && REF.test(q)) redirect(`/admin/orders/${q}`);
  const status = ORDER_STATUSES.includes(sp.status as OrderStatus) ? (sp.status as OrderStatus) : undefined;
  const page = Math.max(0, Number(sp.page ?? 0) || 0);
  await expireDueOrders(db);
  const rows = await listOrders(db, { status, limit: PAGE, offset: page * PAGE });
  const href = (over: { status?: OrderStatus; page?: number }) => {
    const p = new URLSearchParams();
    const st = "status" in over ? over.status : status;
    if (st) p.set("status", st);
    if (over.page) p.set("page", String(over.page));
    const qs = p.toString();
    return `/admin/orders${qs ? `?${qs}` : ""}`;
  };

  return (
    <>
      <PageTitle title="Orders" sub={status ? `Showing ${STATUS_LABEL[status].toLowerCase()} orders.` : "All orders, newest first."}>
        <form action="/admin/orders" role="search" className="relative w-full sm:w-72">
          <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-mist-300" />
          <label className="sr-only" htmlFor="order-q">Find an order by reference</label>
          <input id="order-q" name="q" defaultValue={sp.q ?? ""} placeholder="LX-XXXXX-XXXXX…" autoComplete="off" spellCheck={false} className={`${inputCls} pl-10 font-mono uppercase placeholder:normal-case`} />
          {q && !REF.test(q) && <p className="mt-1.5 text-xs text-[#FF9A8F]">A reference looks like LX-7K2M9-QX4TP.</p>}
        </form>
      </PageTitle>

      <nav aria-label="Filter by status" className="relative -mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {TABS.map((t) => (
          <Link key={t ?? "all"} href={href({ status: t, page: 0 })} aria-current={t === status ? "page" : undefined} className={clsx("inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium ring-1 ring-inset transition-colors", t === status ? "bg-mist-50 text-night-950 ring-mist-50" : "text-mist-200 ring-mist-50/15 hover:text-mist-50 hover:ring-mist-50/30")}>
            {t ? STATUS_LABEL[t] : "All"}
          </Link>
        ))}
        <form action="/admin/orders" className="ml-auto shrink-0">
          <label className="sr-only" htmlFor="status-more">Other status</label>
          <select id="status-more" name="status" defaultValue={status && !TABS.includes(status) ? status : ""} className={`${inputCls} min-h-10 w-auto rounded-full py-0 text-sm`}>
            <option value="">More statuses…</option>
            {ORDER_STATUSES.filter((s) => !TABS.includes(s)).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
          <button className="sr-only focus:not-sr-only focus:ml-2 focus:inline-flex focus:min-h-10 focus:items-center focus:rounded-full focus:px-4 focus:text-sm focus:ring-1 focus:ring-mist-400">Show</button>
        </form>
      </nav>

      <ul className="grid gap-2.5 md:hidden">
        {rows.map((o) => (
          <li key={o.id}>
            <Link href={`/admin/orders/${o.reference}`} className="block rounded-2xl bg-night-900 p-4 ring-1 ring-inset ring-mist-50/10 transition-colors active:bg-night-800">
              <span className="flex items-center justify-between gap-3">
                <span className="font-mono text-sm font-semibold text-mist-50">{o.reference}</span>
                <span className="text-xs text-mist-300">{ago(o.createdAt)}</span>
              </span>
              <span className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <StatusBadge status={o.status as OrderStatus} />
                <span className="font-dusk-display text-lg font-semibold tabular-nums text-mist-50">Rp{money(o.payoutIdr)}</span>
              </span>
              <span className="mt-2 block text-xs text-mist-300">{o.usdtToSend.replace(/\.?0+$/, "")} USDT · {o.networkId.toUpperCase()} · {METHOD_LABEL[o.payoutMethod] ?? o.payoutMethod}</span>
            </Link>
          </li>
        ))}
        {rows.length === 0 && <li className="rounded-2xl p-8 text-center text-mist-300 ring-1 ring-inset ring-mist-50/10">{status ? `No ${STATUS_LABEL[status].toLowerCase()} orders.` : "No orders yet."}</li>}
      </ul>

      <Panel className="hidden overflow-clip p-0! md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[52rem] text-left text-sm" data-testid="orders-table">
            <thead className="text-mist-300">
              <tr className="border-b border-mist-50/10">
                {["Reference", "Status", "Created", "USDT", "Payout", "Network", "Method"].map((h, i) => (
                  <th key={h} scope="col" className={clsx("px-5 py-3.5 font-medium", (i === 3 || i === 4) && "text-right")}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id} className="group border-b border-mist-50/[0.06] transition-colors last:border-0 hover:bg-mist-50/[0.03]">
                  <td className="px-5 py-3.5">
                    <Link className="whitespace-nowrap font-mono font-semibold text-mist-50 underline-offset-4 group-hover:text-ember-300 group-hover:underline" href={`/admin/orders/${o.reference}`}>{o.reference}</Link>
                  </td>
                  <td className="px-5"><StatusBadge status={o.status as OrderStatus} /></td>
                  <td className="whitespace-nowrap px-5 text-mist-200" title={when(o.createdAt)}>{ago(o.createdAt)}</td>
                  <td className="px-5 text-right tabular-nums">{o.usdtToSend.replace(/\.?0+$/, "")}</td>
                  <td className="px-5 text-right font-medium tabular-nums text-mist-50">Rp{money(o.payoutIdr)}</td>
                  <td className="px-5 uppercase text-mist-200">{o.networkId}</td>
                  <td className="px-5 text-mist-200">{METHOD_LABEL[o.payoutMethod] ?? o.payoutMethod}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="px-5 py-12 text-center text-mist-300">{status ? `No ${STATUS_LABEL[status].toLowerCase()} orders.` : "No orders yet."}</p>}
        </div>
      </Panel>

      {(page > 0 || rows.length === PAGE) && (
        <div className="mt-4 flex justify-between gap-3">
          {page > 0 ? <Link className={btnGhostCls} href={href({ page: page - 1 })}>← Newer</Link> : <span />}
          {rows.length === PAGE && <Link className={btnGhostCls} href={href({ page: page + 1 })}>Older →</Link>}
        </div>
      )}
    </>
  );
}
