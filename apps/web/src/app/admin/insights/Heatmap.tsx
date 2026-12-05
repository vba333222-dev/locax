"use client";

import { useState } from "react";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const hh = (h: number) => `${String(h).padStart(2, "0")}:00`;

/** Orders created by weekday and hour (WITA): when customers come. One hue, night to ember. */
export function Heatmap({ grid }: { grid: number[][] }) {
  const [tip, setTip] = useState<{ d: number; h: number } | null>(null);
  const max = Math.max(1, ...grid.flat());
  return (
    <div className="relative">
      <div className="overflow-x-auto pb-1">
        <div className="grid min-w-[34rem] grid-cols-[2.5rem_repeat(24,minmax(0,1fr))] gap-[3px]" onPointerLeave={() => setTip(null)}>
          <span />
          {Array.from({ length: 24 }, (_, h) => (
            <span key={h} aria-hidden className="text-center text-[10px] tabular-nums text-mist-400">{h % 3 === 0 ? String(h).padStart(2, "0") : ""}</span>
          ))}
          {grid.map((row, d) => (
            <div key={d} className="contents">
              <span className="self-center text-xs text-mist-300">{DAYS[d]}</span>
              {row.map((n, h) => {
                const t = n / max;
                return (
                  <span
                    key={h}
                    aria-hidden
                    onPointerEnter={() => setTip({ d, h })}
                    className="heat-cell aspect-square rounded-[4px]"
                    style={{
                      background: n ? `color-mix(in oklab, #ff8a3d ${Math.round(18 + t * 82)}%, #141b24)` : "#141b24",
                      boxShadow: t > 0.75 ? "0 0 12px rgb(255 138 61 / 0.35)" : undefined,
                      animationDelay: `${(d * 24 + h) * 6}ms`,
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {tip && (
        <p className="pointer-events-none absolute right-0 top-0 rounded-lg bg-night-950/95 px-2.5 py-1.5 text-xs tabular-nums text-mist-50 ring-1 ring-inset ring-mist-50/15">
          {DAYS[tip.d]} {hh(tip.h)}–{hh((tip.h + 1) % 24)} · {grid[tip.d]![tip.h]} order{grid[tip.d]![tip.h] === 1 ? "" : "s"}
        </p>
      )}
      <div className="mt-3 flex items-center gap-2 text-xs text-mist-300" aria-hidden>
        <span>Fewer</span>
        <span className="h-2 w-28 rounded-full" style={{ background: "linear-gradient(90deg, #141b24, #ff8a3d)" }} />
        <span>More orders</span>
      </div>
      <details className="mt-3 text-sm text-mist-300">
        <summary className="cursor-pointer select-none hover:text-mist-50">Show as a table</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="tabular-nums text-xs">
            <thead><tr><th className="pr-2 text-left font-medium">Day</th>{Array.from({ length: 24 }, (_, h) => <th key={h} className="px-1 font-medium">{String(h).padStart(2, "0")}</th>)}</tr></thead>
            <tbody>{grid.map((row, d) => <tr key={d}><th className="pr-2 text-left font-medium">{DAYS[d]}</th>{row.map((n, h) => <td key={h} className="px-1 text-center">{n}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

