"use client";

import { RateBadge } from "./Calculator";
import { useQuote } from "./QuoteProvider";
import { formatDecimal, formatIdr } from "@/i18n";

/** Every fee of the current quote as its own line on a sign: the same state the hero calculator writes. */
export function FeeBoard() {
  const { c, locale, q, rate, network, method, location, areaName, mode, isLive, market, amount } = useQuote();
  const dash = "—";
  const rows: Array<{ name: string; note?: string; value: string }> = [
    { name: c.rate, note: "1 USDT", value: rate ? formatIdr(rate, locale) : dash },
    { name: c.gross, note: amount ? `${formatDecimal(amount, locale)} USDT` : undefined, value: q ? formatIdr(q.grossIdr, locale) : dash },
    { name: q?.servicePercent ? `${c.serviceFee} (${formatDecimal(q.servicePercent, locale)}%)` : c.serviceFee, value: q ? `${mode === "ADD_PERCENT" ? "+" : "−"}${formatIdr(q.serviceFeeIdr, locale)}` : dash },
    { name: network ? `${c.networkFee} (${network.standard})` : c.networkFee, note: network ? `${formatDecimal(network.fee.amount, locale)} ${network.fee.denomination}` : undefined, value: q ? `−${formatIdr(q.networkFeeIdr, locale)}` : dash },
  ];
  return (
    <div data-surface="dark" className="sign approach p-6 sm:p-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-xl font-extrabold uppercase tracking-wide">{c.breakdown}</h3>
        <RateBadge />
      </div>
      <dl className="fee-rows mt-5 divide-y-2 divide-almond-50/25 border-y-2 border-almond-50/25">
        {rows.map((r) => (
          <div key={r.name} className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 py-3.5">
            <dt className="font-semibold">
              {r.name}
              {r.note && <span className="block text-sm font-normal text-almond-400 tabular-nums">{r.note}</span>}
            </dt>
            <dd className="text-right font-display text-xl font-extrabold tabular-nums sm:text-2xl">{r.value}</dd>
          </div>
        ))}
        <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 py-5">
          <dt className="text-lg font-extrabold">{c.estimatedPayout}</dt>
          <dd className="text-right font-display text-[clamp(2rem,5vw,3.25rem)] font-black leading-none tabular-nums text-orange-500">{q ? formatIdr(q.payoutIdr, locale) : dash}</dd>
        </div>
        {method === "cash" && (
          <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 py-3.5">
            <dt className="font-semibold">
              {c.courierFee}
              {location && ` (${areaName(location.slug, location.name)})`}
              <span className="block text-sm font-normal text-almond-400">{c.courierNote}</span>
            </dt>
            <dd className="text-right font-display text-xl font-extrabold tabular-nums sm:text-2xl">{q ? formatIdr(q.courierFeeIdr, locale) : dash}</dd>
          </div>
        )}
        {q && q.usdtToSend !== q.usdt && (
          <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 py-3.5">
            <dt className="font-semibold">{c.youWillSend}</dt>
            <dd className="text-right font-display text-xl font-extrabold tabular-nums">{formatDecimal(q.usdtToSend, locale)} USDT</dd>
          </div>
        )}
      </dl>
      <p className="mt-4 text-pretty text-sm text-almond-200">{c.modeNotes[mode]} {c.methodNote}</p>
      {!isLive && <p className="mt-1 text-sm text-almond-200">{c.demoNote}</p>}
      {isLive && market.state === "delayed" && <p className="mt-1 text-sm text-almond-200">{c.live.delayedNote}</p>}
    </div>
  );
}
