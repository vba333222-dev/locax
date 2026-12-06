"use client";

import clsx from "clsx";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { exitArrow } from "./Calculator";
import { useQuote } from "./QuoteProvider";
import { StatusBadge } from "./StatusBadge";
import { fmt, formatIdr } from "@/i18n";
import { localeHref } from "@/i18n/config";
import { demoLocations } from "@/lib/demo-config";

/** The name set twice: on hover the mist copy rolls up out of view and the ember copy rolls in, letter by letter. */
function RollName({ name, locale }: { name: string; locale: string }) {
  const chars = [...new Intl.Segmenter(locale, { granularity: "grapheme" }).segment(name)].map((g) => g.segment);
  const line = chars.map((ch, i) => (
    <span key={i} className="roll-char" style={{ "--i": i } as React.CSSProperties}>
      {ch === " " ? " " : ch}
    </span>
  ));
  return (
    <span className="roll-name relative block overflow-clip pb-[0.06em]">
      {/* letters as inline-blocks would be read one by one: the name is read once, the animated copies are hidden */}
      <span className="sr-only">{name}</span>
      <span aria-hidden className="roll-a block">{line}</span>
      <span aria-hidden className="roll-b absolute inset-0 block text-ember-500">
        {line}
      </span>
    </span>
  );
}

/**
 * Kuta and Denpasar as an editorial index: one wide row each, the name set huge. A row lights when pointed at or
 * focused (a warm wash sweeps in, the name rolls to ember); choosing sets cash delivery to that area for the whole
 * page and returns to the calculator. Everything stays visible on phones, where there is no hover.
 */
export function ExitBoards() {
  const s = useQuote();
  const t = s.dict.locations;
  const chosen = s.method === "cash" ? s.location?.slug : undefined;
  // cash delivery switched off in Admin: the areas stay as information, without a way to pick one
  const cashOn = s.methods.includes("cash");
  const [active, setActive] = useState<string | null>(null);

  const choose = (slug: string) => {
    s.setMethod("cash");
    s.setArea(slug);
    document.getElementById("calculator")?.scrollIntoView({ block: "start" });
    document.getElementById("calc-title")?.focus({ preventScroll: true });
  };

  return (
    <div className="border-b border-mist-50/10" onPointerLeave={() => setActive(null)}>
      {s.deliveryAreas.map((l, i) => {
        const Arrow = exitArrow[l.slug] ?? ArrowUpRight;
        const demo = demoLocations.find((d) => d.slug === l.slug);
        const isChosen = chosen === l.slug;
        return (
          <article
            key={l.slug}
            id={`exit-${l.slug}`}
            data-reveal="fade"
            data-active={active === l.slug ? "" : undefined}
            data-chosen={isChosen ? "" : undefined}
            style={{ "--i": i } as React.CSSProperties}
            onPointerEnter={(e) => e.pointerType !== "touch" && setActive(l.slug)}
            onFocus={() => setActive(l.slug)}
            onBlur={() => setActive(null)}
            className="area-row group relative isolate grid gap-x-10 gap-y-6 border-t border-mist-50/10 py-10 sm:py-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end lg:py-14"
          >
            <span aria-hidden className="area-wash pointer-events-none absolute inset-y-0 -inset-x-4 -z-10 rounded-[2rem] sm:-inset-x-8" />

            <div className="@container min-w-0">
              <div className="flex flex-wrap items-center gap-3 text-sm font-medium">
                <span className="tabular-nums text-ember-500">{String(i + 1).padStart(2, "0")}</span>
                {demo && <StatusBadge status={demo.status} dict={t} />}
              </div>
              <h3 className="area-name mt-4 font-dusk-display font-semibold leading-[0.88] tracking-[-0.05em] text-mist-50">
                <RollName name={s.areaName(l.slug, l.name)} locale={s.locale} />
              </h3>
              <p className="mt-5 max-w-md text-pretty text-lg text-mist-200">{(t.items as Record<string, { text: string } | undefined>)[l.slug]?.text}</p>
              {(l.slug === "kuta" || l.slug === "denpasar") && (
                <Link href={localeHref(s.locale, `/${l.slug}`)} className="draw-link mt-3 inline-flex min-h-11 items-center font-medium text-ember-300">
                  {fmt(s.dict.home.areaMore, { area: s.areaName(l.slug, l.name) })} →
                </Link>
              )}
            </div>

            <div className="flex flex-col gap-6 lg:items-end">
              <dl className="grid grid-cols-2 gap-6 lg:text-right">
                <div>
                  <dt className="text-sm text-mist-300">{t.feeLabel}</dt>
                  <dd className="mt-1 font-dusk-display text-[clamp(1.5rem,2.6vw,2.25rem)] font-medium tabular-nums tracking-[-0.02em] text-mist-50">{formatIdr(l.courierFeeIdr, s.locale)}</dd>
                </div>
                {demo && (
                  <div>
                    <dt className="text-sm text-mist-300">{t.timeLabel}</dt>
                    <dd className="mt-1 font-dusk-display text-[clamp(1.5rem,2.6vw,2.25rem)] font-medium tracking-[-0.02em] text-mist-50">{demo.eta[s.locale]}</dd>
                  </div>
                )}
              </dl>
              {cashOn ? (
              <button
                type="button"
                aria-pressed={isChosen}
                onClick={() => choose(l.slug)}
                className={clsx(
                  "press inline-flex min-h-14 items-center gap-4 self-start rounded-full py-2 pl-7 pr-2 text-lg font-semibold ring-1 ring-inset transition-[background-color,color,box-shadow,transform] duration-300 lg:self-end",
                  isChosen ? "bg-mist-50 text-night-950 ring-mist-50" : "text-mist-50 ring-mist-200 group-data-[active]:bg-ember-500 group-data-[active]:text-night-950 group-data-[active]:ring-ember-500",
                )}
              >
                {s.dict.home.chooseArea}
                <span aria-hidden className={clsx("inline-flex size-10 items-center justify-center rounded-full transition-[background-color,color,transform] duration-500 ease-[var(--ease-out-expo)] group-data-[active]:rotate-[-12deg]", isChosen ? "bg-night-950 text-mist-50" : "bg-mist-50/10 text-ember-500 group-data-[active]:bg-night-950")}>
                  <Arrow strokeWidth={2.25} className="size-5" />
                </span>
              </button>
              ) : (
                <p className="self-start text-pretty text-mist-300 lg:self-end">{s.dict.home.deliveryPaused}</p>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
