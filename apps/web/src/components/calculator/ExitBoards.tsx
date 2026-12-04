"use client";

import clsx from "clsx";
import { ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useState } from "react";
import { exitArrow } from "./Calculator";
import { useQuote } from "./QuoteProvider";
import { StatusBadge } from "./StatusBadge";
import { formatIdr } from "@/i18n";
import { demoLocations } from "@/lib/demo-config";

/**
 * South Bali, simplified to one line: the west coast down to Kuta, the airport isthmus, the Bukit, Benoa bay and
 * Sanur. Abstract on purpose: a courier's sketch, not a tourist map.
 */
const COAST =
  "M20 0C40 60 70 110 100 160C120 200 135 235 148 262C156 280 162 300 166 318C168 330 160 342 150 352C120 360 92 372 88 400C86 425 120 440 170 438C230 436 290 430 318 404C334 388 330 366 312 356C300 350 298 336 292 320C286 306 268 312 250 318C228 324 206 318 196 304C214 292 236 286 252 270C270 250 290 220 304 190C320 150 340 80 352 0Z";
const AIRPORT = { x: 178, y: 322 };
// each area: its zone on the map, the courier's road from the airport, where its label sits
const PLACES: Record<string, { x: number; y: number; r: number; road: string; label: { x: number; y: number; anchor: "start" | "end" } }> = {
  kuta: { x: 156, y: 252, r: 26, road: "M178 322C172 302 162 282 156 252", label: { x: 128, y: 214, anchor: "end" } },
  denpasar: { x: 232, y: 168, r: 40, road: "M178 322C192 282 206 222 232 168", label: { x: 278, y: 132, anchor: "start" } },
};

function AreaMap({ active, names, fees }: { active: string; names: Record<string, string>; fees: Record<string, string> }) {
  const reduce = useReducedMotion();
  const road = PLACES[active]?.road;
  return (
    <div data-testid="area-map" aria-hidden translate="no" data-reveal="fade" className="area-map relative overflow-clip rounded-[2rem] bg-night-900/60 ring-1 ring-inset ring-mist-50/10 backdrop-blur-xl">
      <svg viewBox="0 0 400 440" className="block h-auto w-full">
        <defs>
          <pattern id="map-dots" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="var(--color-mist-50)" fillOpacity="0.07" />
          </pattern>
        </defs>
        <rect width="400" height="440" fill="url(#map-dots)" />
        <path d={COAST} pathLength={1} className="map-coast" fill="var(--color-mist-50)" fillOpacity="0.035" stroke="var(--color-mist-300)" strokeOpacity="0.5" strokeWidth="1.2" />

        {Object.entries(PLACES).map(([slug, p]) => {
          const on = slug === active;
          return (
            <g key={slug} data-zone={slug} data-active={on ? "" : undefined} className="map-zone">
              <circle cx={p.x} cy={p.y} r={p.r} className="map-zone-fill" />
              <circle cx={p.x} cy={p.y} r={p.r} className="map-zone-ring" pathLength={1} />
              <circle cx={p.x} cy={p.y} r="3.5" className="map-zone-dot" />
              <text x={p.label.x} y={p.label.y} textAnchor={p.label.anchor} className="map-label">
                {names[slug]}
              </text>
              <text x={p.label.x} y={p.label.y + 18} textAnchor={p.label.anchor} className="map-fee">
                {fees[slug]}
              </text>
            </g>
          );
        })}

        {road && (
          // keyed by the area, so switching areas draws the new road from the airport again
          <g key={active} data-route={active}>
            <path d={road} pathLength={1} className="map-road" />
            {!reduce && (
              <circle r="4.5" className="map-courier">
                <animateMotion dur="2.6s" repeatCount="indefinite" path={road} keyPoints="0;1" keyTimes="0;1" calcMode="linear" />
              </circle>
            )}
          </g>
        )}

        <g className="map-north">
          <line x1="372" y1="44" x2="372" y2="20" />
          <path d="M366 28 372 18 378 28" />
          <text x="372" y="60" textAnchor="middle">N</text>
        </g>

        <g className="map-airport">
          <line x1="196" y1="319" x2="146" y2="326" strokeWidth="5" strokeLinecap="round" />
          <circle cx={AIRPORT.x} cy={AIRPORT.y} r="6" />
          <text x="200" y="350">DPS</text>
        </g>
      </svg>
    </div>
  );
}

/**
 * Kuta and Denpasar on one map. Pointing at (or focusing) an area previews its zone and the courier's road from the
 * airport; choosing it sets cash delivery to that area for the whole page and returns to the calculator.
 */
export function ExitBoards() {
  const s = useQuote();
  const t = s.dict.locations;
  const selected = s.method === "cash" ? s.location?.slug : undefined;
  const [preview, setPreview] = useState<string | null>(null);
  const active = preview ?? selected ?? s.deliveryAreas[0]?.slug ?? "kuta";
  const names = Object.fromEntries(s.deliveryAreas.map((l) => [l.slug, s.areaName(l.slug, l.name)]));
  const fees = Object.fromEntries(s.deliveryAreas.map((l) => [l.slug, formatIdr(l.courierFeeIdr, s.locale)]));

  const choose = (slug: string) => {
    s.setMethod("cash");
    s.setArea(slug);
    document.getElementById("calculator")?.scrollIntoView({ block: "start" });
    document.getElementById("calc-title")?.focus({ preventScroll: true });
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
      <div className="lg:sticky lg:top-28">
        <AreaMap active={active} names={names} fees={fees} />
      </div>

      <div className="flex flex-col gap-4" onPointerLeave={() => setPreview(null)}>
        {s.deliveryAreas.map((l, i) => {
          const Arrow = exitArrow[l.slug] ?? ArrowUpRight;
          const demo = demoLocations.find((d) => d.slug === l.slug);
          const isActive = active === l.slug;
          const isChosen = selected === l.slug;
          return (
            <article
              key={l.slug}
              id={`exit-${l.slug}`}
              data-reveal="fade"
              style={{ "--i": i } as React.CSSProperties}
              onPointerEnter={(e) => e.pointerType !== "touch" && setPreview(l.slug)}
              onFocus={() => setPreview(l.slug)}
              onBlur={() => setPreview(null)}
              className={clsx(
                "area-row group relative rounded-[1.75rem] bg-night-900/70 p-6 ring-1 ring-inset backdrop-blur-xl transition-[box-shadow,background-color] duration-300 sm:p-8",
                isChosen ? "ring-ember-500/70" : isActive ? "ring-mist-50/25" : "ring-mist-50/10",
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium tabular-nums text-ember-500">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-2 font-dusk-display text-[clamp(2.25rem,4.5vw,3.25rem)] font-semibold leading-[0.95] tracking-[-0.04em] text-mist-50">{names[l.slug]}</h3>
                </div>
                <span aria-hidden className={clsx("inline-flex size-12 shrink-0 items-center justify-center rounded-full transition-[background-color,color,transform] duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-0.5 group-hover:rotate-[-8deg]", isActive ? "bg-ember-500 text-night-950" : "bg-mist-50/[0.06] text-ember-500")}>
                  <Arrow strokeWidth={2.25} className="size-6" />
                </span>
              </div>
              <p className="mt-4 max-w-md text-pretty text-mist-200">{(t.items as Record<string, { text: string } | undefined>)[l.slug]?.text}</p>
              <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-mist-50/10 pt-5">
                <div>
                  <dt className="text-sm text-mist-300">{t.feeLabel}</dt>
                  <dd className="mt-1 font-dusk-display text-2xl font-medium tabular-nums text-mist-50">{fees[l.slug]}</dd>
                </div>
                {demo && (
                  <div>
                    <dt className="text-sm text-mist-300">{t.timeLabel}</dt>
                    <dd className="mt-1 font-dusk-display text-2xl font-medium text-mist-50">{demo.eta[s.locale]}</dd>
                  </div>
                )}
              </dl>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                {demo && <StatusBadge status={demo.status} dict={t} />}
                <button
                  type="button"
                  aria-pressed={isChosen}
                  onClick={() => choose(l.slug)}
                  className={clsx(
                    "press inline-flex min-h-12 items-center rounded-full px-6 font-semibold ring-1 ring-inset transition-[background-color,color,box-shadow,transform] duration-200",
                    isChosen ? "bg-mist-50 text-night-950 ring-mist-50" : "text-mist-50 ring-mist-200 hover:bg-mist-50 hover:text-night-950",
                  )}
                >
                  {s.dict.home.chooseArea}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
