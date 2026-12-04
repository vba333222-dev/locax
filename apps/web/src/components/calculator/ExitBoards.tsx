"use client";

import clsx from "clsx";
import { ArrowUpRight } from "lucide-react";
import { exitArrow } from "./Calculator";
import { useQuote } from "./QuoteProvider";
import { StatusBadge } from "./StatusBadge";
import { formatIdr } from "@/i18n";
import { demoLocations } from "@/lib/demo-config";

/** Kuta and Denpasar as two destination signs. Choosing one sets cash delivery to that area and drives back to the calculator. */
export function ExitBoards() {
  const s = useQuote();
  const t = s.dict.locations;
  const choose = (slug: string) => {
    s.setMethod("cash");
    s.setArea(slug);
    const calc = document.getElementById("calculator");
    calc?.scrollIntoView({ block: "start" });
    document.getElementById("calc-title")?.focus({ preventScroll: true });
  };
  return (
    <div className="grid gap-6 md:grid-cols-2 md:gap-8">
      {s.deliveryAreas.map((l, i) => {
        const Arrow = exitArrow[l.slug] ?? ArrowUpRight;
        const demo = demoLocations.find((d) => d.slug === l.slug);
        const active = s.method === "cash" && s.location?.slug === l.slug;
        return (
          <article key={l.slug} id={`exit-${l.slug}`} data-surface="dark" className={clsx("sign flex flex-col p-7 sm:p-10", i % 2 ? "slide-right" : "slide-left")}>
            <div className={clsx("flex items-start justify-between gap-4", i % 2 && "flex-row-reverse")}>
              <h3 className="exit-name font-display text-[clamp(2.5rem,6vw,4.25rem)] font-black leading-none">{s.areaName(l.slug, l.name)}</h3>
              <Arrow aria-hidden strokeWidth={3.25} className="exit-arrow size-14 shrink-0 sm:size-20" />
            </div>
            <p className="mt-4 max-w-sm text-almond-200">{(t.items as Record<string, { text: string } | undefined>)[l.slug]?.text}</p>
            <dl className="mt-6 divide-y-2 divide-almond-50/25 border-y-2 border-almond-50/25">
              <div className="grid grid-cols-[1fr_auto] items-baseline gap-4 py-3">
                <dt className="text-almond-200">{t.feeLabel}</dt>
                <dd className="font-display text-2xl font-extrabold tabular-nums">{formatIdr(l.courierFeeIdr, s.locale)}</dd>
              </div>
              {demo && (
                <div className="grid grid-cols-[1fr_auto] items-baseline gap-4 py-3">
                  <dt className="text-almond-200">{t.timeLabel}</dt>
                  <dd className="font-display text-2xl font-extrabold">{demo.eta[s.locale]}</dd>
                </div>
              )}
            </dl>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              {demo && <StatusBadge status={demo.status} dict={t} />}
              <button
                type="button"
                aria-pressed={active}
                onClick={() => choose(l.slug)}
                className={clsx(
                  "inline-flex min-h-12 items-center rounded-[var(--radius-control)] border-[3px] border-almond-50 px-5 font-bold transition-colors",
                  active ? "bg-almond-50 text-cypress-900" : "text-almond-50 hover:bg-almond-50 hover:text-cypress-900",
                )}
              >
                {s.dict.home.chooseArea}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
