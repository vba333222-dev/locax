"use client";

import clsx from "clsx";
import { ArrowUpLeft, ArrowUpRight } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { FeeBar } from "./FeeBar";
import { RollingNumber } from "./RollingNumber";
import { radioArrows, useQuote } from "./QuoteProvider";
import { fmt, formatDecimal, formatIdr } from "@/i18n";
import { payoutMethodIds } from "@/lib/demo-config";

const badgeClass = {
  demo: "bg-orange-500 text-cypress-950",
  live: "bg-almond-50 text-success",
  delayed: "bg-orange-500 text-cypress-950",
  pending: "bg-cypress-800 text-almond-200",
  down: "bg-almond-50 text-error",
};

/** The rate state, said in words. Shared by the calculator and the fee board. */
export function RateBadge({ className }: { className?: string }) {
  const { badge, isLive, market } = useQuote();
  return (
    <span data-testid="rate-badge" data-rate-state={isLive ? market.state : "demo"} className={clsx("inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-bold", badgeClass[badge.tone], className)}>
      <span aria-hidden className="size-2 rounded-full bg-current" />
      {badge.text}
    </span>
  );
}

/** Which way each exit leaves the gantry: Kuta to the south-west, Denpasar to the north-east. */
export const exitArrow: Record<string, typeof ArrowUpLeft> = { kuta: ArrowUpLeft, denpasar: ArrowUpRight };

function Continue() {
  const { c, q, paused, orderingOpen, href } = useQuote();
  const label = orderingOpen ? c.continue : c.continuePreview;
  return (
    <>
      {!orderingOpen && <p className="mb-3 text-sm font-semibold text-almond-50">{c.previewNote}</p>}
      {paused || !q ? (
        <Button variant="primary" size="lg" className="w-full" disabled aria-disabled="true">
          {label}
        </Button>
      ) : (
        <ButtonLink href={href} variant="primary" size="lg" className="w-full">
          {label}
        </ButtonLink>
      )}
    </>
  );
}

/** The calculator as it sits on the hero board: amount, payout, network, method and the two exits. */
export function Calculator() {
  const s = useQuote();
  const { c, locale, q } = s;
  return (
    <section aria-labelledby="calc-title" className="@container min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="calc-title" tabIndex={-1} className="font-display text-xl font-extrabold uppercase tracking-wide text-almond-50">
          {c.title}
        </h2>
        <RateBadge />
      </div>
      {s.isLive && (s.market.state === "live" || s.market.state === "delayed") && (
        <p className="mt-2 text-sm text-almond-400" data-testid="rate-meta">
          {fmt(c.live.source, { source: c.live.sources[s.market.source] })} · {fmt(c.live.updated, { seconds: String(s.market.ageSec) })}
        </p>
      )}
      {s.paused && (
        <div role="status" data-testid="rate-paused" className="mt-4 rounded-[var(--radius-control)] border-2 border-almond-50 p-4">
          <p className="font-bold text-almond-50">{s.market.state === "connecting" ? c.live.connecting : c.live.unavailableTitle}</p>
          <p className="mt-1 text-sm text-almond-200">{s.market.state === "connecting" ? c.live.connectingText : c.live.unavailableText}</p>
        </div>
      )}

      <div className="mt-4 space-y-3.5">
        <Input
          tone="dark"
          label={c.send}
          suffix="USDT"
          inputMode="decimal"
          autoComplete="off"
          maxLength={16}
          value={s.typed}
          error={s.error}
          hint={s.pricing ? `${c.min} ${formatDecimal(s.pricing.minUsdt, locale)}\u2002·\u2002${c.max} ${formatDecimal(s.pricing.maxUsdt, locale)} USDT` : undefined}
          onChange={(e) => s.setTyped(e.target.value)}
        />

        <div className="border-y-2 border-almond-50/30 py-3">
          <p className="text-sm font-semibold text-almond-200">{c.receive}</p>
          <p className="mt-1 flex items-baseline justify-between gap-3" aria-live="polite" aria-atomic="true">
            <span className="font-display text-[clamp(2.1rem,7cqi,3rem)] font-black leading-none tabular-nums text-orange-500">
              {q ? <RollingNumber text={formatIdr(q.payoutIdr, locale)} /> : "Rp —"}
            </span>
            <span className="text-sm font-bold text-almond-200">IDR</span>
          </p>
          {q && (
            <FeeBar
              locale={locale}
              parts={[
                { label: c.estimatedPayout, idr: q.payoutIdr },
                { label: c.serviceFee, idr: q.serviceFeeIdr },
                { label: c.networkFee, idr: q.networkFeeIdr },
              ]}
            />
          )}
        </div>

        {/* phones: the default selection is already complete, so Continue comes right after the payout and the options follow it */}
        <div className="lg:hidden">
          <Continue />
        </div>

        <div className="grid gap-4 @lg:grid-cols-2">
          <Select tone="dark" label={c.network} hint={c.networkHelp} value={s.network?.id ?? ""} onChange={(e) => s.setNetworkId(e.target.value)}>
            {s.networks.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label} ({n.standard})
              </option>
            ))}
          </Select>

          <div>
            <p id="method-label" className="mb-2 text-sm font-semibold text-almond-200">{c.payout}</p>
            <div role="radiogroup" aria-labelledby="method-label" className="flex flex-wrap gap-1.5">
              {payoutMethodIds.map((id) => {
                const active = id === s.method;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    tabIndex={active ? 0 : -1}
                    onClick={() => s.setMethod(id)}
                    onKeyDown={radioArrows}
                    className={clsx(
                      "method-chip min-h-12 flex-auto rounded-[var(--radius-control)] border-2 px-3 text-sm font-bold leading-tight transition-colors",
                      active ? "border-almond-50 bg-almond-50 text-cypress-900" : "border-almond-50/50 text-almond-50 hover:border-almond-50",
                    )}
                  >
                    {c.methods[id]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {s.method === "cash" && (
          <div>
            <p id="area-label" className="mb-2 text-sm font-semibold text-almond-200">{c.location}</p>
            <div role="radiogroup" aria-labelledby="area-label" className="grid grid-cols-1 gap-2.5 @xs:grid-cols-2">
              {s.deliveryAreas.map((l) => {
                const active = l.slug === s.location?.slug;
                const Arrow = exitArrow[l.slug] ?? ArrowUpRight;
                return (
                  <button
                    key={l.slug}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    tabIndex={active ? 0 : -1}
                    onClick={() => s.setArea(l.slug)}
                    onKeyDown={radioArrows}
                    className={clsx(
                      "flex min-h-16 items-center gap-2 rounded-[0.9rem] border-[3px] px-2.5 py-2 text-left transition-colors sm:gap-3 sm:px-3",
                      active ? "border-almond-50 bg-almond-50 text-cypress-900" : "border-almond-50/60 text-almond-50 hover:border-almond-50",
                    )}
                  >
                    <Arrow aria-hidden strokeWidth={3} className="size-6 shrink-0 sm:size-7" />
                    <span className="min-w-0">
                      <span className="place block font-display text-lg font-extrabold leading-tight">{s.areaName(l.slug, l.name)}</span>
                      <span className={clsx("block text-sm font-semibold tabular-nums", active ? "text-cypress-700" : "text-almond-200")}>{formatIdr(l.courierFeeIdr, locale)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="max-lg:hidden">
          <Continue />
        </div>
      </div>
    </section>
  );
}
