import { count, eq } from "drizzle-orm";
import { getSetting, orders, expireDueOrders, ORDER_STATUSES } from "@locax/db";
import { WORKER_URL } from "@/lib/rate-server";
import { requireAdmin } from "@/lib/server/admin";
import { Flash, Panel, when } from "./_ui";
import Link from "next/link";

async function workerStatus() {
  const token = process.env.MARKET_WORKER_TOKEN;
  if (!token) return { error: "MARKET_WORKER_TOKEN is not set for the web app, so rate diagnostics are unavailable." } as const;
  try {
    const r = await fetch(`${WORKER_URL}/v1/status`, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(2500), cache: "no-store" });
    if (!r.ok) return { error: `Worker answered HTTP ${r.status}.` } as const;
    return { data: (await r.json()) as { snapshot: { status: string; rate: string | null; source: string | null; transport: string | null; unavailableReason: string | null; degradedReason: string | null; discrepancy: { pct: string; exceedsBand: boolean } | null; sources: Array<{ source: string; state: string; fresh: boolean; ageMs: number | null; bid: string | null; ask: string | null; transport: string | null; lastError: string | null; marketVerified: boolean | null; invalidReason: string | null }> }; config: { mode: { type: string }; basis: string; staleMs: number; priority: string[] } } } as const;
  } catch {
    return { error: "Market worker is unreachable." } as const;
  }
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string; msg?: string; err?: string }> }) {
  const { db } = await requireAdmin("orders.read");
  const sp = await searchParams;
  await expireDueOrders(db);
  const [rows, ordersSetting, w] = await Promise.all([db.select({ status: orders.status, n: count() }).from(orders).groupBy(orders.status), getSetting(db, "orders_enabled"), workerStatus()]);
  const by = Object.fromEntries(rows.map((r) => [r.status, r.n]));
  const attention = ORDER_STATUSES.filter((s) => ["DEPOSIT_RECEIVED", "UNDER_REVIEW", "REQUOTE_REQUIRED", "APPROVED", "PAYING_OUT", "REJECTED"].includes(s));
  void eq;
  return (
    <div className="space-y-6">
      <Flash err={sp.denied ? "You do not have permission for that." : sp.err} msg={sp.msg} />
      <div className="grid gap-6 md:grid-cols-2">
        <Panel title="Ordering">
          <p data-testid="orders-state" className="text-lg font-bold">
            Switch: {ordersSetting ? "ON" : "OFF"} · Server flag: {process.env.ORDERS_ENABLED === "true" ? "ON" : "OFF"}
          </p>
          <p className="mt-2 text-sm text-ink-muted">Customers can order only when both are ON. Real-money ordering stays off until legal and operational readiness is confirmed.</p>
        </Panel>
        <Panel title="Needs attention">
          <ul className="space-y-1">
            {attention.map((s) => (
              <li key={s} className="flex justify-between"><Link className="underline" href={`/admin/orders?status=${s}`}>{s}</Link><span className="font-bold tabular-nums">{by[s] ?? 0}</span></li>
            ))}
          </ul>
        </Panel>
      </div>
      <Panel title="Market rate">
        {"error" in w ? (
          <p data-testid="worker-error" className="font-semibold text-error">{w.error}</p>
        ) : (
          <>
            <p data-testid="rate-summary" className="text-lg font-bold">
              {w.data.snapshot.status.toUpperCase()} · {w.data.snapshot.rate ?? "no price"} {w.data.snapshot.source ? `(${w.data.snapshot.source}, ${w.data.snapshot.transport})` : ""}
              {w.data.snapshot.unavailableReason ? ` · ${w.data.snapshot.unavailableReason}` : ""}
              {w.data.snapshot.degradedReason ? ` · ${w.data.snapshot.degradedReason}` : ""}
            </p>
            <p className="mt-1 text-sm text-ink-muted">Mode {w.data.config.mode.type}, basis {w.data.config.basis}, stale after {w.data.config.staleMs / 1000}s, priority {w.data.config.priority.join(" > ")}</p>
            {w.data.snapshot.discrepancy && <p className="mt-1 text-sm font-semibold">Source discrepancy {w.data.snapshot.discrepancy.pct}% {w.data.snapshot.discrepancy.exceedsBand ? "(exceeds band)" : ""}</p>}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead><tr className="border-b-2 border-almond-400"><th className="py-2">Source</th><th>State</th><th>Bid</th><th>Ask</th><th>Path</th><th>Age</th><th>Verified</th><th>Last error</th></tr></thead>
                <tbody>
                  {w.data.snapshot.sources.map((s) => (
                    <tr key={s.source} className="border-b border-almond-400/60">
                      <td className="py-2 font-semibold">{s.source}</td><td>{s.fresh ? "fresh" : s.state}</td><td>{s.bid ?? "-"}</td><td>{s.ask ?? "-"}</td><td>{s.transport ?? "-"}</td>
                      <td>{s.ageMs === null ? "-" : `${Math.round(s.ageMs / 1000)}s`}</td><td>{s.marketVerified === null ? "unknown" : s.marketVerified ? "yes" : "NO"}</td><td className="max-w-56 truncate">{s.invalidReason ?? s.lastError ?? ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        <p className="mt-3 text-xs text-ink-muted">Checked {when(new Date())}</p>
      </Panel>
    </div>
  );
}
