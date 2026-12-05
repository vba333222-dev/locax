import clsx from "clsx";
import Link from "next/link";
import { busyHeatmap, financeSummary, growthSeries, orderOutcomes, orderSize, returningCustomers, type Db } from "@locax/db";
import { OutcomeBars, ServiceMix } from "./Breakdowns";
import { busyWords, compactIdr, PERIODS, periodDays } from "./geometry";
import { GrowthChart } from "./GrowthChart";
import { Heatmap } from "./Heatmap";

const WITA = 8 * 3600_000;
const range = (r: { fromDay: string; toDay: string }) => ({ from: new Date(Date.parse(`${r.fromDay}T00:00:00Z`) - WITA), to: new Date(Date.parse(`${r.toDay}T00:00:00Z`) - WITA + 86_400_000) });
const sum = (xs: string[]) => xs.reduce((a, b) => a + Number(b), 0);

function Card({ title, sub, children, className }: { title: string; sub?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={clsx("rounded-[1.5rem] bg-night-900 p-5 ring-1 ring-inset ring-mist-50/10 sm:p-6", className)}>
      <h2 className="font-dusk-display text-lg font-semibold tracking-[-0.01em] text-mist-50">{title}</h2>
      {sub && <p className="mt-1 text-pretty text-sm text-mist-300">{sub}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Business charts for the owner and finance staff: growth, busy hours, service mix, outcomes, order size. */
export async function Insights({ db, rangeKey }: { db: Db; rangeKey?: string }) {
  const p = periodDays(rangeKey);
  const [cur, prev, summary, heat, outcomes, size, ret] = await Promise.all([
    growthSeries(db, { ...p.cur, bucket: p.bucket }),
    growthSeries(db, { ...p.prev, bucket: p.bucket }),
    financeSummary(db, range(p.cur)),
    busyHeatmap(db, p.heat),
    orderOutcomes(db, p.cur),
    orderSize(db, p.cur),
    returningCustomers(db),
  ]);
  const words = busyWords(heat);
  const prevTotals = { volumeIdr: sum(prev.map((x) => x.volumeIdr)), usdt: sum(prev.map((x) => x.usdt)), orders: prev.reduce((a, x) => a + x.orders, 0), profitIdr: sum(prev.map((x) => x.profitIdr)) };

  return (
    <section aria-label="Business insights" className="mt-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-dusk-display text-2xl font-semibold tracking-[-0.02em] text-mist-50">Insights</h2>
          <p className="mt-1 text-sm text-mist-300">{p.cur.fromDay} to {p.cur.toDay} (WITA), compared with the {PERIODS.find((x) => x.key === p.key)!.label} before.</p>
        </div>
        <nav aria-label="Insights period" className="flex gap-1.5">
          {PERIODS.map((x) => (
            <Link key={x.key} href={x.key === "30d" ? "/admin" : `/admin?range=${x.key}`} scroll={false} aria-current={x.key === p.key ? "page" : undefined} className={clsx("inline-flex min-h-10 items-center rounded-full px-4 text-sm font-medium ring-1 ring-inset transition-colors", x.key === p.key ? "bg-mist-50 text-night-950 ring-mist-50" : "text-mist-200 ring-mist-50/15 hover:text-mist-50 hover:ring-mist-50/30")}>
              {x.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="grid gap-5">
        <GrowthChart points={cur} prev={prevTotals} week={p.bucket === "week"} />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <Card title="Busy and quiet times" sub={`Orders created by weekday and hour, WITA${p.key === "12m" ? " (last 90 days)" : ""}.`}>
            <Heatmap grid={heat} />
            {words.busiest && (
              <p className="mt-4 text-sm text-mist-200">
                Busiest: <span className="font-medium text-mist-50">{words.busiest}</span>. Quietest daytime hour: <span className="font-medium text-mist-50">{words.quietest}</span>.
              </p>
            )}
          </Card>
          <Card title="Order outcomes" sub="How the orders created in this period ended.">
            <OutcomeBars o={outcomes} />
          </Card>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          <Card title="Service mix" sub="Completed orders by payout method." className="lg:col-span-2">
            <ServiceMix byMethod={summary.byMethod} />
          </Card>
          <Card title="Order size" sub="Payout per completed order.">
            <dl className="grid gap-4">
              <div><dt className="text-sm text-mist-300">Average</dt><dd className="font-dusk-display text-2xl font-semibold tabular-nums text-mist-50">{size.orders ? compactIdr(Number(size.averageIdr)) : "—"}</dd></div>
              <div><dt className="text-sm text-mist-300">Median</dt><dd className="font-dusk-display text-2xl font-semibold tabular-nums text-mist-50">{size.orders ? compactIdr(Number(size.medianIdr)) : "—"}</dd></div>
              <div>
                <dt className="text-sm text-mist-300">Returning customers</dt>
                <dd className="font-dusk-display text-2xl font-semibold tabular-nums text-mist-50">{ret.accounts ? `${Math.round((ret.returning / ret.accounts) * 100)}%` : "—"}</dd>
                <dd className="text-xs text-mist-300">{ret.accounts ? `${ret.returning} of ${ret.accounts} accounts ordered twice or more (all time). Guests cannot be counted.` : "Counted from customer accounts only; none yet."}</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </section>
  );
}
