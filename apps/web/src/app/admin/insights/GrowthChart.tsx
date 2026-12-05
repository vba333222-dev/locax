"use client";

import clsx from "clsx";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { GrowthPoint } from "@locax/db";
import { change, compactIdr, linePath, niceMax, scale } from "./geometry";

type Metric = "volumeIdr" | "usdt" | "orders" | "profitIdr";
const METRICS: Array<{ key: Metric; label: string }> = [
  { key: "volumeIdr", label: "Volume" },
  { key: "usdt", label: "USDT" },
  { key: "orders", label: "Orders" },
  { key: "profitIdr", label: "Profit" },
];
const H = 260;
const PAD = { t: 16, r: 12, b: 28, l: 56 };
const EASE = [0.16, 1, 0.3, 1] as const;

const full = (k: Metric, v: number) => (k === "orders" ? v.toLocaleString("en-US") : k === "usdt" ? `${v.toLocaleString("en-US", { maximumFractionDigits: 2 })} USDT` : `${v < 0 ? "-" : ""}Rp${Math.abs(v).toLocaleString("en-US")}`);
const axis = (k: Metric, v: number) => (k === "orders" ? String(v) : k === "usdt" ? (v >= 1000 ? `${+(v / 1000).toFixed(1)}K` : String(v)) : compactIdr(v));
const dayLabel = (d: string, week: boolean) => {
  const t = new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  return week ? `Week of ${t}` : t;
};

/** Growth over the period: one metric at a time, its total and its change against the previous period. */
export function GrowthChart({ points, prev, week }: { points: GrowthPoint[]; prev: Record<Metric, number>; week: boolean }) {
  const [metric, setMetric] = useState<Metric>("volumeIdr");
  const [hover, setHover] = useState<number | null>(null);
  const [w, setW] = useState(720);
  const box = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const gid = useId().replace(/:/g, "");

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e!.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const values = useMemo(() => points.map((p) => Number(p[metric])), [points, metric]);
  const total = values.reduce((a, b) => a + b, 0);
  const delta = change(total, prev[metric]);
  const lo = Math.min(0, ...values);
  const hi = niceMax(Math.max(...values, 0));
  const x = scale([0, Math.max(1, points.length - 1)], [PAD.l, w - PAD.r]);
  const y = scale([lo, hi], [H - PAD.b, PAD.t]);
  const pts = values.map((v, i) => [x(i), y(v)] as [number, number]);
  const line = linePath(pts);
  const area = pts.length ? `${line}L${pts.at(-1)![0]},${y(Math.max(lo, 0))}L${pts[0]![0]},${y(Math.max(lo, 0))}Z` : "";
  const ticks = [lo, lo + (hi - lo) / 2, hi].filter((v, i, a) => a.indexOf(v) === i);
  const every = Math.max(1, Math.ceil(points.length / Math.max(2, Math.floor(w / 90))));
  const empty = total === 0 && values.every((v) => v === 0);
  const active = hover ?? null;
  const pick = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    const i = Math.round(((clientX - r.left - PAD.l) / (w - PAD.l - PAD.r)) * (points.length - 1));
    setHover(Math.max(0, Math.min(points.length - 1, i)));
  };

  return (
    <section aria-labelledby={`${gid}-h`} className="rounded-[1.5rem] bg-night-900 p-5 ring-1 ring-inset ring-mist-50/10 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id={`${gid}-h`} className="font-dusk-display text-lg font-semibold tracking-[-0.01em] text-mist-50">Business growth</h2>
          <p className="mt-2 font-dusk-display text-3xl font-semibold tabular-nums tracking-[-0.02em] text-mist-50">{full(metric, total)}</p>
          <p className={clsx("mt-1 text-sm tabular-nums", delta.dir === "up" ? "text-[#8FE3B0]" : delta.dir === "down" ? "text-[#FF9A8F]" : "text-mist-300")}>
            {delta.dir === "new" ? "New this period" : `${delta.pct! > 0 ? "+" : ""}${delta.pct}% vs previous period`}
          </p>
        </div>
        <div role="tablist" aria-label="Metric" className="flex gap-1 rounded-full bg-night-950/70 p-1 ring-1 ring-inset ring-mist-50/10">
          {METRICS.map((mm) => (
            <button
              key={mm.key}
              role="tab"
              aria-selected={metric === mm.key}
              onClick={() => setMetric(mm.key)}
              className={clsx("min-h-9 rounded-full px-3.5 text-sm font-medium transition-colors duration-200", metric === mm.key ? "bg-mist-50 text-night-950" : "text-mist-300 hover:text-mist-50")}
            >
              {mm.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={box}
        className="relative mt-5 touch-pan-y select-none rounded-xl"
        tabIndex={0}
        role="group"
        aria-label={`${METRICS.find((mm) => mm.key === metric)!.label} by ${week ? "week" : "day"}. Use the arrow keys to read each point.`}
        onPointerMove={(e) => pick(e.clientX)}
        onPointerDown={(e) => pick(e.clientX)}
        onPointerLeave={() => setHover(null)}
        onBlur={() => setHover(null)}
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
          e.preventDefault();
          setHover((h) => (e.key === "Home" ? 0 : e.key === "End" ? points.length - 1 : Math.max(0, Math.min(points.length - 1, (h ?? points.length - 1) + (e.key === "ArrowLeft" ? -1 : 1)))));
        }}
      >
        <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} aria-hidden className="block overflow-visible">
          <defs>
            <linearGradient id={`${gid}-a`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#ff8a3d" stopOpacity="0.35" />
              <stop offset="1" stopColor="#ff8a3d" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={w - PAD.r} y1={y(t)} y2={y(t)} stroke="#f4f1ea" strokeOpacity={t === 0 ? 0.18 : 0.07} />
              <text x={PAD.l - 10} y={y(t)} dy="0.32em" textAnchor="end" fontSize="11" fill="#9e9a90" className="tabular-nums">{axis(metric, t)}</text>
            </g>
          ))}
          {points.map((p, i) =>
            (i % every === 0 && points.length - 1 - i >= every * 0.6) || i === points.length - 1 ? (
              <text key={p.bucket} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"} fontSize="11" fill="#9e9a90">
                {dayLabel(p.bucket, false)}
              </text>
            ) : null,
          )}
          {!empty && (
            <>
              <motion.path key={`a-${metric}`} d={area} fill={`url(#${gid}-a)`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, ease: EASE, delay: 0.25 }} />
              <motion.path
                key={`l-${metric}`}
                d={line}
                fill="none"
                stroke="#ff8a3d"
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.1, ease: EASE }}
              />
            </>
          )}
          {active !== null && pts[active] && (
            <g>
              <line x1={pts[active][0]} x2={pts[active][0]} y1={PAD.t} y2={H - PAD.b} stroke="#f4f1ea" strokeOpacity="0.25" />
              <circle cx={pts[active][0]} cy={pts[active][1]} r={5} fill="#ff8a3d" stroke="#0c1117" strokeWidth={2} />
            </g>
          )}
        </svg>
        {empty && <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-mist-300">No completed orders in this period.</p>}
        {active !== null && points[active] && (
          <div
            className="pointer-events-none absolute top-2 z-10 rounded-xl bg-night-950/95 px-3 py-2 text-sm shadow-lg ring-1 ring-inset ring-mist-50/15 backdrop-blur"
            style={{ left: Math.min(Math.max(pts[active]![0] - 70, 0), w - 150) }}
          >
            <p className="text-xs text-mist-300">{dayLabel(points[active].bucket, week)}</p>
            <p className="font-medium tabular-nums text-mist-50">{full(metric, values[active]!)}</p>
            {metric !== "orders" && <p className="text-xs tabular-nums text-mist-300">{points[active].orders} order{points[active].orders === 1 ? "" : "s"}</p>}
          </div>
        )}
        <p aria-live="polite" className="sr-only">{active !== null && points[active] ? `${dayLabel(points[active].bucket, week)}: ${full(metric, values[active]!)}` : ""}</p>
      </div>

      <details className="mt-3 text-sm text-mist-300">
        <summary className="cursor-pointer select-none hover:text-mist-50">Show as a table</summary>
        <div className="mt-2 max-h-64 overflow-auto">
          <table className="w-full tabular-nums">
            <thead className="text-left text-xs uppercase tracking-[0.08em]"><tr><th className="py-1 font-medium">{week ? "Week of" : "Day"}</th><th className="py-1 text-right font-medium">Orders</th><th className="py-1 text-right font-medium">Volume</th><th className="py-1 text-right font-medium">USDT</th><th className="py-1 text-right font-medium">Profit</th></tr></thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.bucket} className="border-t border-mist-50/[0.06]"><td className="py-1">{p.bucket}</td><td className="py-1 text-right">{p.orders}</td><td className="py-1 text-right">{full("volumeIdr", Number(p.volumeIdr))}</td><td className="py-1 text-right">{Number(p.usdt).toLocaleString("en-US")}</td><td className="py-1 text-right">{full("profitIdr", Number(p.profitIdr))}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
