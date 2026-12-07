import { count } from "drizzle-orm";
import { Insights } from "./insights/Insights";
import { can, countNewTransfers, getSetting, orders, expireDueOrders, type OrderStatus } from "@locax/db";
import { ArrowRight } from "lucide-react";
import { WORKER_URL } from "@/lib/rate-server";
import { requireAdmin } from "@/lib/server/admin";
import { ATTENTION, Flash, money, PageTitle, Panel, STATUS_LABEL, when } from "./_ui";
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

type Worker = Awaited<ReturnType<typeof workerStatus>>;

const rateTone: Record<string, string> = { ok: "bg-dusk-300/15 text-dusk-300", degraded: "bg-ember-500/15 text-ember-300", unavailable: "bg-[#FF9A8F]/15 text-[#FF9A8F]" };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string; msg?: string; err?: string; range?: string }> }) {
  const { user, db } = await requireAdmin("orders.read");
  const sp = await searchParams;
  await expireDueOrders(db);
  const [rows, ordersSetting, w, newDeposits] = await Promise.all([db.select({ status: orders.status, n: count() }).from(orders).groupBy(orders.status), getSetting(db, "orders_enabled"), workerStatus(), countNewTransfers(db)]);
  const by = Object.fromEntries(rows.map((r) => [r.status, r.n])) as Partial<Record<OrderStatus, number>>;
  const flag = process.env.ORDERS_ENABLED === "true";
  const open = ordersSetting && flag;
  const pending = by.PENDING_DEPOSIT ?? 0;

  return (
    <>
      <Flash err={sp.denied ? "You do not have permission for that." : sp.err} msg={sp.msg} />
      <PageTitle title="Dashboard" sub={`Checked ${when(new Date())}`} />
      {newDeposits > 0 && (
        <Link href="/admin/deposits" data-testid="new-deposits-banner" className="mb-5 flex items-center justify-between gap-3 rounded-2xl bg-ember-500/[0.07] px-4 py-3 font-semibold text-ember-300 ring-1 ring-inset ring-ember-500/30">
          {newDeposits} new USDT {newDeposits === 1 ? "deposit" : "deposits"} waiting <ArrowRight aria-hidden className="size-4" />
        </Link>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <Panel title="Ordering" description="Customers can order only when both switches are on.">
          <p className={`flex items-center gap-3 font-dusk-display text-2xl font-semibold tracking-[-0.02em] ${open ? "text-dusk-300" : "text-mist-50"}`}>
            <span aria-hidden className={`size-3 rounded-full ${open ? "animate-pulse bg-dusk-300" : "bg-mist-400"}`} />
            {open ? "Open for orders" : "Closed to customers"}
          </p>
          <dl data-testid="orders-state" className="relative mt-5 grid grid-cols-2 gap-3 text-sm">
            <Switch label="Admin switch" on={ordersSetting} />
            <Switch label="Server flag" on={flag} />
          </dl>
          {can(user.role, "settings.write") && (
            <Link href="/admin/settings" className="draw-link mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ember-300">
              Ordering settings <ArrowRight aria-hidden className="size-4" />
            </Link>
          )}
        </Panel>

        <Panel title="Needs attention" description={pending ? `${pending} order${pending === 1 ? "" : "s"} waiting for a deposit.` : "Orders waiting for a step from you."}>
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {ATTENTION.map((st) => {
              const n = by[st] ?? 0;
              return (
                <li key={st}>
                  <Link
                    href={`/admin/orders?status=${st}`}
                    className={`group flex h-full flex-col justify-between gap-3 rounded-2xl p-4 ring-1 ring-inset transition-[background-color,box-shadow] duration-200 ${n ? "bg-ember-500/[0.08] ring-ember-500/40 hover:bg-ember-500/[0.14]" : "ring-mist-50/10 hover:bg-mist-50/[0.04]"}`}
                  >
                    <span className={`font-dusk-display text-3xl font-semibold tabular-nums ${n ? "text-ember-300" : "text-mist-400"}`}>{n}</span>
                    <span className="text-sm font-medium text-mist-200 group-hover:text-mist-50">{STATUS_LABEL[st]}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>

      {can(user.role, "finance.read") && <Insights db={db} rangeKey={sp.range} />}

      <div className="mt-5">
        <MarketRate w={w} />
      </div>
    </>
  );
}

function Switch({ label, on }: { label: string; on: boolean }) {
  return (
    <div className="rounded-2xl bg-night-950 px-4 py-3 ring-1 ring-inset ring-mist-50/10">
      <dt className="text-mist-300">{label}</dt>
      {/* the label is read once more, invisibly, so "Admin switch: ON" is one phrase for screen readers and tests */}
      <dd className={`mt-0.5 font-semibold ${on ? "text-dusk-300" : "text-mist-100"}`}><span className="sr-only">{label}: </span>{on ? "ON" : "OFF"}</dd>
    </div>
  );
}

function MarketRate({ w }: { w: Worker }) {
  if ("error" in w)
    return (
      <Panel title="Market rate">
        <p data-testid="worker-error" className="rounded-2xl bg-mist-50 px-4 py-3 text-sm font-semibold text-error">{w.error}</p>
      </Panel>
    );
  const s = w.data.snapshot;
  const c = w.data.config;
  return (
    <Panel
      title="Market rate"
      description={`Mode ${c.mode.type} · basis ${c.basis} · stale after ${c.staleMs / 1000}s · priority ${c.priority.join(" > ")}`}
      actions={<span className={`rounded-full px-3 py-1 text-sm font-semibold ${rateTone[s.status] ?? rateTone.unavailable}`}>{s.status.toUpperCase()}</span>}
    >
      <p data-testid="rate-summary" className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="font-dusk-display text-4xl font-semibold tabular-nums tracking-[-0.03em] text-mist-50">{s.rate ? `Rp${money(s.rate.split(".")[0]!)}` : "No price"}</span>
        <span className="text-sm text-mist-300">
          {s.status.toUpperCase()}
          {s.source ? ` · ${s.source}, ${s.transport}` : ""}
          {s.unavailableReason ? ` · ${s.unavailableReason}` : ""}
          {s.degradedReason ? ` · ${s.degradedReason}` : ""}
        </span>
      </p>
      {s.discrepancy && <p className={`mt-2 text-sm font-semibold ${s.discrepancy.exceedsBand ? "text-[#FF9A8F]" : "text-mist-200"}`}>Sources differ by {s.discrepancy.pct}%{s.discrepancy.exceedsBand ? " (beyond the band)" : ""}</p>}
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="text-mist-300">
            <tr className="border-b border-mist-50/10">
              {["Source", "State", "Bid", "Ask", "Path", "Age", "Verified", "Last error"].map((h) => <th key={h} scope="col" className="py-2.5 pr-4 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {s.sources.map((x) => (
              <tr key={x.source} className="border-b border-mist-50/[0.06] last:border-0">
                <td className="py-3 pr-4 font-semibold capitalize text-mist-50">{x.source}</td>
                <td className="pr-4"><span className={x.fresh ? "text-dusk-300" : "text-mist-300"}>{x.fresh ? "fresh" : x.state}</span></td>
                <td className="pr-4 tabular-nums">{x.bid ?? "–"}</td>
                <td className="pr-4 tabular-nums">{x.ask ?? "–"}</td>
                <td className="pr-4 text-mist-200">{x.transport ?? "–"}</td>
                <td className="pr-4 tabular-nums text-mist-200">{x.ageMs === null ? "–" : `${Math.round(x.ageMs / 1000)}s`}</td>
                <td className="pr-4">{x.marketVerified === null ? <span className="text-mist-300">unknown</span> : x.marketVerified ? "yes" : <span className="font-semibold text-[#FF9A8F]">NO</span>}</td>
                <td className="max-w-56 truncate text-mist-300" title={x.invalidReason ?? x.lastError ?? ""}>{x.invalidReason ?? x.lastError ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
