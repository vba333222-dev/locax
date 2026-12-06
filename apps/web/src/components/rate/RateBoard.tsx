"use client";

import { calculateQuote, type NetworkFee } from "@locax/pricing";
import clsx from "clsx";
import { useEffect, useState } from "react";
import { RateBadge } from "@/components/calculator/Calculator";
import { useQuote } from "@/components/calculator/QuoteProvider";
import { RollingNumber } from "@/components/calculator/RollingNumber";
import { fmt, formatIdr } from "@/i18n";
import type { Dictionary } from "@/i18n/dictionaries/en";

export type BoardSeed = {
  rate: string;
  source: string;
  at: number;
  fee: NetworkFee;
  rows: Array<{ usdt: string; payoutIdr: string | null }>;
  note: string;
};

const per = (payout: string, usdt: string) => (BigInt(payout) / BigInt(usdt)).toString();
const baliTime = (at: number, locale: string) => new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Makassar" }).format(at);

/**
 * The rate as a customer gets it: the net rupiah per USDT leads, the market price is the reference under it.
 * Server-rendered from the seed (so crawlers read real numbers), then follows the live price from the quote context.
 * Each amount row loads that amount into the calculator.
 */
export function RateBoard({ seed, t }: { seed: BoardSeed; t: Dictionary["rate"] }) {
  const { rate, isLive, pricing, locale, setTyped, amount } = useQuote();
  const live = isLive && rate && pricing ? rate : null;
  const [at, setAt] = useState(seed.at);
  useEffect(() => {
    if (live) setAt(Date.now());
  }, [live]);

  const rows = seed.rows.map(({ usdt, payoutIdr }) => {
    if (!live || !pricing) return { usdt, payoutIdr };
    const q = calculateQuote({ usdt, rate: live, config: pricing, networkFee: seed.fee });
    return { usdt, payoutIdr: q.ok ? q.quote.payoutIdr : null };
  });
  const lead = rows.find((r) => r.usdt === "500")?.payoutIdr;
  const source = seed.source ? seed.source[0]!.toUpperCase() + seed.source.slice(1) : "";

  const pick = (usdt: string) => {
    setTyped(usdt);
    if (window.innerWidth < 1024) document.getElementById("rate-calc")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };

  return (
    <div data-reveal="fade-load" className="mt-10 max-w-xl overflow-clip rounded-[2rem] bg-night-900/75 ring-1 ring-inset ring-mist-50/10 backdrop-blur-xl">
      <div className="p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-medium text-mist-200">{t.youGet}</p>
          <RateBadge />
        </div>
        {lead ? (
          <p className="mt-3 font-dusk-display text-[clamp(3rem,7vw,4.75rem)] font-semibold leading-none tracking-[-0.035em] text-mist-50 tabular-nums">
            <span className="mr-1 align-top text-[0.42em] font-medium tracking-normal text-mist-300">Rp</span>
            <RollingNumber text={formatIdr(per(lead, "500"), locale).replace(/^Rp/, "")} />
          </p>
        ) : null}
        <p className="mt-3 text-sm text-mist-300">{t.youGetNote}</p>
        <p className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1 border-t border-mist-50/10 pt-4 text-sm text-mist-300">
          <span>{t.market}</span>
          <span className="font-medium text-mist-100 tabular-nums">{formatIdr(live ?? seed.rate, locale)}</span>
          <span aria-hidden>·</span>
          <span>{fmt(t.updated, { time: baliTime(at, locale), source })}</span>
        </p>
      </div>

      <div className="border-t border-mist-50/10 px-3 pb-3 pt-4 sm:px-4">
        <div className="flex items-baseline justify-between px-3 pb-2 text-sm text-mist-300">
          <h2 className="font-dusk-display text-base font-semibold text-mist-50">{t.tableTitle}</h2>
          <span className="hidden sm:inline">{t.colPer}</span>
        </div>
        <ul className="grid gap-1">
          {rows.map(({ usdt, payoutIdr }) => {
            const on = amount === usdt;
            return (
              <li key={usdt}>
                <button
                  type="button"
                  aria-pressed={on}
                  disabled={!payoutIdr}
                  onClick={() => pick(usdt)}
                  className={clsx(
                    "grid min-h-14 w-full grid-cols-[5.75rem_minmax(0,1fr)] sm:grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl px-3 text-left tabular-nums transition-[background-color,box-shadow] duration-300 ease-[var(--ease-out-expo)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember-300 disabled:cursor-default",
                    on ? "bg-ember-500/[0.12] ring-1 ring-inset ring-ember-500/50" : "hover:bg-mist-50/[0.05]",
                  )}
                >
                  <span className="whitespace-nowrap font-medium text-mist-200">{`${usdt} USDT`}</span>
                  <span className={clsx("font-dusk-display text-xl font-medium", on ? "text-ember-300" : "text-mist-50")}>{payoutIdr ? formatIdr(payoutIdr, locale) : t.outOfRange}</span>
                  <span className="hidden text-sm text-mist-300 sm:inline">{payoutIdr ? formatIdr(per(payoutIdr, usdt), locale) : "—"}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="px-3 pb-2 pt-3 text-pretty text-sm text-mist-300">
          {t.pick} {seed.note}
        </p>
      </div>
    </div>
  );
}
