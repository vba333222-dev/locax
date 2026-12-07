"use client";

import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useEffect, useRef } from "react";
import { SplitText } from "@/components/motion/SplitText";
import { RateBadge } from "./Calculator";
import { useQuote } from "./QuoteProvider";
import { fmt, formatDecimal, formatIdr } from "@/i18n";

/**
 * The fee section: the current quote written out as a sum, gross minus each fee equals the payout.
 * On wide screens the section pins and each line settles as you scroll (CSS reads --p, 0..1, written here without
 * re-rendering). Without JS or with reduced motion --p is absent, which CSS reads as 1: every line fully visible.
 */
export function FeeBoard() {
  const { c, dict, locale, q, rate, network, method, location, areaName, mode, isLive, market, amount, promo, atm } = useQuote();
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end end"] });
  const write = (v: number) => {
    const el = ref.current;
    if (reduce || !el) return;
    const p = Math.min(1, v * 1.2);
    el.style.setProperty("--p", p.toFixed(3));
    // --t per line, set on the line itself: WebKit can keep a stale value derived from an inherited --p
    el.querySelectorAll<HTMLElement>(".fee-sum > *").forEach((line) => {
      const k = Number(line.style.getPropertyValue("--k")) || 0;
      line.style.setProperty("--t", Math.max(0, Math.min(1, p * 7 - k)).toFixed(3));
    });
  };
  useMotionValueEvent(scrollYProgress, "change", write);
  // first paint matches the current scroll position, not --p = 1
  useEffect(() => write(scrollYProgress.get()), []);

  const dash = "—";
  const lines: Array<{ name: string; note?: string; value: string; sign?: string; gain?: boolean }> = [
    { name: amount ? `${c.gross} (${formatDecimal(amount, locale)} USDT)` : c.gross, value: q ? formatIdr(q.grossIdr, locale) : dash },
    ...(q && q.spreadIdr !== "0" ? [{ name: `${c.spread} (${formatDecimal(q.spreadPercent, locale)}%)`, note: c.spreadNote, value: formatIdr(q.spreadIdr, locale), sign: "−" }] : []),
    { name: q?.servicePercent ? `${c.serviceFee} (${formatDecimal(q.servicePercent, locale)}%)` : c.serviceFee, note: c.serviceFeeNote, value: q ? formatIdr(q.serviceFeeIdr, locale) : dash, sign: mode === "ADD_PERCENT" ? "+" : "−" },
    ...(q && q.promoIdr !== "0" && promo ? [{ name: c.promoLine, note: promo.title, value: formatIdr(q.promoIdr, locale), sign: "+", gain: true }] : []),
    { name: network ? `${c.networkFee} (${network.standard})` : c.networkFee, note: network ? fmt(c.networkFeeNote, { amount: `${formatDecimal(network.fee.amount, locale)} ${network.fee.denomination}` }) : undefined, value: q ? formatIdr(q.networkFeeIdr, locale) : dash, sign: "−" },
  ];

  return (
    <section ref={ref} id="fees" data-glow="0.2" data-warm="0.35" className="fees relative">
      <div className="fees-stage mx-auto grid max-w-6xl items-center lg:items-start gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20 lg:py-0">
        <div>
          <p aria-hidden className="section-index">01</p>
          <SplitText as="h2" text={dict.home.feesTitle} locale={locale} className="section-display mt-4" />
          <p data-reveal="fade" className="mt-6 max-w-md text-pretty text-lg text-mist-200">
            {dict.home.courierLine}
          </p>
          <div data-reveal="fade" style={{ "--i": 1 } as React.CSSProperties} className="mt-8 space-y-2 text-sm text-mist-300">
            <RateBadge />
            <p className="max-w-md text-pretty">
              {c.modeNotes[mode]} {c.methodNote}
            </p>
            {!isLive && <p className="max-w-md text-pretty">{c.demoNote}</p>}
            {isLive && market.state === "delayed" && <p className="max-w-md">{c.live.delayedNote}</p>}
          </div>
        </div>

        <div className="relative">
          <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-mist-300">{c.breakdown}</h3>
          {/* the current runs down the sum as it is read */}
          <span aria-hidden className="fees-rail absolute -left-5 top-2 bottom-2 w-px origin-top bg-gradient-to-b from-mist-50/40 to-ember-500 max-sm:hidden" />
          <dl className="fee-sum">
            <div className="fee-line" style={{ "--k": 0 } as React.CSSProperties}>
              <dt className="text-mist-300">
                {c.rate}
                <span className="block text-sm text-mist-300">1 USDT</span>
              </dt>
              <dd key={rate ?? dash} className="text-right font-dusk-display text-xl font-medium tabular-nums text-mist-100">{rate ? formatIdr(rate, locale) : dash}</dd>
            </div>
            {lines.map((l, i) => (
              <div key={l.name} className="fee-line" style={{ "--k": i + 1 } as React.CSSProperties}>
                <dt className="text-mist-100">
                  {l.name}
                  {l.note && <span className="block text-sm tabular-nums text-mist-300">{l.note}</span>}
                </dt>
                {/* a new element per figure: iOS Safari did not re-measure a box whose text changed in place */}
                <dd key={`${l.sign ?? ""}${l.value}`} className={`text-right font-dusk-display text-[clamp(1.5rem,3vw,2.25rem)] font-medium leading-none tracking-[-0.02em] tabular-nums ${l.gain ? "text-dusk-300" : "text-mist-50"}`}>
                  {l.sign && q ? `${l.sign}${l.value}` : l.value}
                </dd>
              </div>
            ))}
            <div aria-hidden className="fee-rule" style={{ "--k": lines.length + 1 } as React.CSSProperties} />
            <div className="fee-line fee-total" style={{ "--k": lines.length + 2 } as React.CSSProperties}>
              <dt className="text-lg font-semibold text-mist-50">{c.youReceive}</dt>
              <dd key={q?.payoutIdr ?? dash} className="text-right font-dusk-display text-[clamp(2.5rem,6vw,4.75rem)] font-semibold leading-none tracking-[-0.04em] tabular-nums text-ember-500">
                {q ? formatIdr(q.payoutIdr, locale) : dash}
              </dd>
            </div>
            {atm && atm.atmIdr !== "0" && (
              <div data-testid="fee-atm-split" className="fee-line" style={{ "--k": lines.length + 3 } as React.CSSProperties}>
                <dt className="text-mist-100">{c.methods.atm}</dt>
                <dd key={atm.atmIdr} style={{ whiteSpace: "normal" }} className="text-right text-sm tabular-nums text-mist-200">{fmt(c.atmSplit, { atm: formatIdr(atm.atmIdr, locale), rest: formatIdr(atm.remainderIdr, locale) })}</dd>
              </div>
            )}
            {q && q.usdtToSend !== q.usdt && (
              <div className="fee-line" style={{ "--k": lines.length + 3 } as React.CSSProperties}>
                <dt className="text-mist-100">{c.youWillSend}</dt>
                <dd key={q.usdtToSend} className="text-right font-dusk-display text-xl font-medium tabular-nums text-mist-50">{formatDecimal(q.usdtToSend, locale)} USDT</dd>
              </div>
            )}
          </dl>
          {/* what is NOT taken from the payout: kept out of the sum so it never reads as a LocaX charge */}
          <ul className="mt-6 space-y-2 rounded-lg border border-mist-50/10 bg-mist-50/[0.03] px-4 py-3 text-sm text-pretty text-mist-300">
            {method === "cash" && (
              <li>
                <span className="text-mist-100">
                  {c.courierFee}
                  {location && ` (${areaName(location.slug, location.name)})`}
                </span>{" "}
                <span className="tabular-nums text-mist-100">{q ? formatIdr(q.courierFeeIdr, locale) : dash}</span> — {c.courierNote}
              </li>
            )}
            <li>{c.senderFeeNote}</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
