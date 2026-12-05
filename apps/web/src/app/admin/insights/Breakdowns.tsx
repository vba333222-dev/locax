import type { FinanceSummary, Outcomes } from "@locax/db";
import { compactIdr } from "./geometry";

/** Validated categorical palette on the night surface (dataviz validator: all checks pass, dark mode). */
export const METHOD_COLOR = { cash: "#e76624", bank: "#338ced", ewallet: "#00a888", atm: "#d28e05" } as const;
const METHOD_LABEL = { cash: "Cash delivery", bank: "Bank transfer", ewallet: "E-wallet", atm: "ATM cardless" } as const;
const METHODS = ["cash", "bank", "ewallet", "atm"] as const;
const pct = (v: number, t: number) => (t > 0 ? Math.round((v / t) * 100) : 0);

function Stack({ label, parts }: { label: string; parts: Array<{ key: (typeof METHODS)[number]; v: number }> }) {
  const pos = parts.map((p) => ({ ...p, v: Math.max(0, p.v) }));
  const total = pos.reduce((a, p) => a + p.v, 0);
  return (
    <div>
      <p className="mb-2 text-sm text-mist-200">{label}</p>
      {total === 0 ? (
        <div className="h-3 rounded-full bg-night-800" />
      ) : (
        <div className="flex h-3 gap-[2px] overflow-hidden rounded-full" role="img" aria-label={`${label}: ${pos.map((p) => `${METHOD_LABEL[p.key]} ${pct(p.v, total)}%`).join(", ")}`}>
          {pos.filter((p) => p.v > 0).map((p, i) => (
            <span key={p.key} className="grow-in h-full origin-left" style={{ width: `${(p.v / total) * 100}%`, background: METHOD_COLOR[p.key], animationDelay: `${i * 80}ms` }} />
          ))}
        </div>
      )}
    </div>
  );
}

export function ServiceMix({ byMethod }: { byMethod: FinanceSummary["byMethod"] }) {
  const vol = METHODS.map((k) => ({ key: k, v: Number(byMethod[k].payoutIdr) }));
  const prof = METHODS.map((k) => ({ key: k, v: Number(byMethod[k].profitIdr) }));
  const vt = vol.reduce((a, p) => a + p.v, 0);
  return (
    <div className="grid gap-5">
      <Stack label="Share of volume" parts={vol} />
      <Stack label="Share of profit" parts={prof} />
      <ul className="grid gap-2 text-sm" aria-label="By payout method">
        {METHODS.map((k) => (
          <li key={k} className="flex items-center gap-3">
            <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: METHOD_COLOR[k] }} />
            <span className="min-w-0 flex-1 text-mist-200">{METHOD_LABEL[k]}</span>
            <span className="tabular-nums text-mist-300">{byMethod[k].orders} · {pct(Number(byMethod[k].payoutIdr), vt)}%</span>
            <span className="w-20 text-right tabular-nums text-mist-50">{compactIdr(Number(byMethod[k].payoutIdr))}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function OutcomeBars({ o }: { o: Outcomes }) {
  const rows = [
    ["Completed", o.completed],
    ["In progress", o.inProgress],
    ["Expired", o.expired],
    ["Cancelled", o.cancelled],
    ["Rejected or refunded", o.rejected],
  ] as const;
  return (
    <div>
      <p className="font-dusk-display text-3xl font-semibold tabular-nums tracking-[-0.02em] text-mist-50">{o.total ? `${pct(o.completed, o.total)}%` : "—"}</p>
      <p className="mt-1 text-sm text-mist-300">{o.total ? `of ${o.total} order${o.total === 1 ? "" : "s"} created were completed` : "No orders created in this period."}</p>
      <ul className="mt-5 grid gap-3 text-sm">
        {rows.map(([label, n], i) => (
          <li key={label}>
            <div className="mb-1 flex justify-between gap-3"><span className="text-mist-200">{label}</span><span className="tabular-nums text-mist-50">{n} · {pct(n, o.total)}%</span></div>
            <div className="h-1.5 overflow-hidden rounded-full bg-night-800">
              <span className="grow-in block h-full origin-left rounded-full" style={{ width: `${pct(n, o.total)}%`, background: i === 0 ? "#ff8a3d" : "#6f6c66", animationDelay: `${i * 70}ms` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
