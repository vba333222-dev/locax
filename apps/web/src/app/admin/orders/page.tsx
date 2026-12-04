import Link from "next/link";
import { expireDueOrders, listOrders, ORDER_STATUSES, type OrderStatus } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { inputCls, btnCls, money, Panel, when } from "../_ui";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const { db } = await requireAdmin("orders.read");
  const sp = await searchParams;
  const status = ORDER_STATUSES.includes(sp.status as OrderStatus) ? (sp.status as OrderStatus) : undefined;
  const page = Math.max(0, Number(sp.page ?? 0) || 0);
  await expireDueOrders(db);
  const rows = await listOrders(db, { status, limit: 50, offset: page * 50 });
  return (
    <Panel title="Orders">
      <form className="mb-4 flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold">Status
          <select name="status" defaultValue={status ?? ""} className={inputCls + " mt-1"}>
            <option value="">All</option>
            {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <button className={btnCls}>Filter</button>
      </form>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm" data-testid="orders-table">
          <thead><tr className="border-b-2 border-almond-400"><th className="py-2">Reference</th><th>Status</th><th>Created</th><th>USDT</th><th>Payout IDR</th><th>Network</th><th>Method</th></tr></thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id} className="border-b border-almond-400/60">
                <td className="py-2"><Link className="font-semibold underline" href={`/admin/orders/${o.reference}`}>{o.reference}</Link></td>
                <td>{o.status}</td><td>{when(o.createdAt)}</td><td className="tabular-nums">{o.usdtToSend.replace(/\.?0+$/, "")}</td><td className="tabular-nums">{money(o.payoutIdr)}</td><td>{o.networkId}</td><td>{o.payoutMethod}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={7} className="py-6 text-center text-ink-muted">No orders.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex gap-4 text-sm font-semibold">
        {page > 0 && <Link href={`/admin/orders?${new URLSearchParams({ ...(status ? { status } : {}), page: String(page - 1) })}`}>Previous</Link>}
        {rows.length === 50 && <Link href={`/admin/orders?${new URLSearchParams({ ...(status ? { status } : {}), page: String(page + 1) })}`}>Next</Link>}
      </div>
    </Panel>
  );
}
