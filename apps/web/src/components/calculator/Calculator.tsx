"use client";

import * as m from "motion/react-m";
import clsx from "clsx";
import { ArrowUpLeft, ArrowUpRight, ShieldCheck, Ticket, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { flow } from "@/components/motion/flow";
import { spring } from "@/components/motion/tokens";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { FeeBar } from "./FeeBar";
import { RollingNumber } from "./RollingNumber";
import { radioArrows, useQuote } from "./QuoteProvider";
import { fmt, formatDecimal, formatIdr } from "@/i18n";
import { localeHref } from "@/i18n/config";
import { payoutMethodIds } from "@/lib/demo-config";

const badgeClass = {
  demo: "bg-ember-500 text-night-950",
  live: "bg-mist-50 text-success",
  delayed: "bg-ember-500 text-night-950",
  pending: "bg-mist-50/10 text-mist-100",
  down: "bg-mist-50 text-error",
};

/** The rate state, said in words. Shared by the calculator and the fee breakdown. */
export function RateBadge({ className }: { className?: string }) {
  const { badge, isLive, market } = useQuote();
  return (
    <span data-testid="rate-badge" data-rate-state={isLive ? market.state : "demo"} className={clsx("inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold", badgeClass[badge.tone], className)}>
      <span aria-hidden className={clsx("size-1.5 rounded-full bg-current", badge.tone === "live" && "rate-pulse")} />
      {badge.text}
    </span>
  );
}

/** Which way each area lies from the airport road: Kuta to the south-west, Denpasar to the north-east. */
export const exitArrow: Record<string, typeof ArrowUpLeft> = { kuta: ArrowUpLeft, denpasar: ArrowUpRight };

function Continue() {
  const { c, q, paused, orderingOpen, href } = useQuote();
  const label = orderingOpen ? c.continue : c.continuePreview;
  return (
    <>
      {!orderingOpen && <p className="mb-3 text-sm text-mist-200">{c.previewNote}</p>}
      {paused || !q ? (
        <Button variant="primary" size="lg" className="w-full" disabled>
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

/** "Have a promo code?": a quiet link that opens a field; once applied, the promo is a line of its own with its bonus. */
function PromoBox() {
  const s = useQuote();
  const t = s.c.promo;
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  if (!s.promosAvailable) return null;

  const rule = (p: NonNullable<typeof s.promo>) => fmt(p.kind === "percent" ? t.percent : t.idr, { value: p.kind === "percent" ? formatDecimal(p.value, s.locale) : formatIdr(p.value, s.locale).replace(/^Rp\s?/, "") });

  async function apply(e: FormEvent) {
    e.preventDefault();
    if (!code.trim() || busy) return;
    setBusy(true);
    setErr(null);
    const r = await s.checkPromo(code, s.amount ?? "0");
    setBusy(false);
    if ("promo" in r) {
      s.setPromo(r.promo);
      setCode("");
      setOpen(false);
    } else setErr(fmt(t.reasons[r.reason], { min: formatDecimal(r.minUsdt ?? "0", s.locale) }));
  }

  if (s.promo)
    return (
      <div data-testid="promo-applied" className="promo-in mt-3 flex items-center gap-3 rounded-xl bg-dusk-300/10 px-3 py-2.5 ring-1 ring-inset ring-dusk-300/30">
        <Ticket aria-hidden className="size-4 shrink-0 text-dusk-300" />
        <p className="min-w-0 flex-1 text-sm">
          <span className="block truncate font-semibold text-mist-50">{s.promo.title}</span>
          <span className="block text-mist-200">{s.promoApplies ? rule(s.promo) : fmt(t.below, { min: formatDecimal(s.promo.minUsdt, s.locale) })}</span>
        </p>
        {s.promoApplies && s.q && <span className="shrink-0 font-semibold tabular-nums text-dusk-300">+{formatIdr(s.q.promoIdr, s.locale)}</span>}
        <button type="button" onClick={() => s.setPromo(null)} aria-label={t.remove} className="press -mr-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-mist-300 transition-colors hover:bg-mist-50/10 hover:text-mist-50">
          <X aria-hidden className="size-4" />
        </button>
      </div>
    );

  return open ? (
    <form onSubmit={apply} className="promo-in mt-3">
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="promo-code">{t.label}</label>
        <input
          id="promo-code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder={`${t.label}…`}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={20}
          autoFocus
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? "promo-err" : undefined}
          className="min-h-11 min-w-0 flex-1 rounded-full bg-night-950 px-4 font-mono text-sm uppercase tracking-wide text-mist-50 ring-1 ring-inset ring-mist-400 placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-mist-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
        />
        <button disabled={busy || !code.trim()} className="press inline-flex min-h-11 shrink-0 items-center rounded-full bg-mist-50 px-5 text-sm font-semibold text-night-950 transition-[opacity,transform] disabled:opacity-50">
          {busy ? t.applying : t.apply}
        </button>
      </div>
      <p id="promo-err" role="alert" className="min-h-0 text-sm">
        {err && <span className="err-in mt-2 inline-block rounded-xl bg-mist-50 px-3 py-1.5 font-medium text-error">{err}</span>}
      </p>
    </form>
  ) : (
    <button type="button" onClick={() => setOpen(true)} className="draw-link mt-3 inline-flex min-h-9 items-center gap-2 text-sm font-medium text-mist-200 hover:text-mist-50">
      <Ticket aria-hidden className="size-4 text-dusk-300" />
      {t.open}
    </button>
  );
}

/** One option of a radio row. The selected fill slides between options (shared layoutId per group). */
function Choice({ group, active, onSelect, className, children }: { group: string; active: boolean; onSelect: () => void; className?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      tabIndex={active ? 0 : -1}
      onClick={onSelect}
      onKeyDown={radioArrows}
      className={clsx(
        "press relative isolate rounded-2xl ring-1 ring-inset transition-[color,box-shadow,transform] duration-200",
        active ? "text-night-950 ring-transparent" : "text-mist-50 ring-mist-400 hover:ring-mist-200",
        className,
      )}
    >
      {active && <m.span layoutId={group} transition={spring} aria-hidden className="absolute inset-0 -z-10 rounded-2xl bg-mist-50" />}
      {children}
    </button>
  );
}

/** The calculator on the hero panel: amount, payout, network, method and the two cash areas. The price is never hidden or delayed. */
export function Calculator() {
  const s = useQuote();
  const { c, locale, q } = s;
  const noNetworks = !s.paused && s.networks.length === 0;

  // the hero's current swells with the amount; a motion value, so typing never re-renders the shader
  useEffect(() => {
    const n = Number(s.amount);
    flow.set(Number.isFinite(n) && n > 0 ? Math.min(1, 0.2 + (n / 5000) * 0.8) : 0.15);
  }, [s.amount]);

  return (
    <section aria-labelledby="calc-title" className="@container min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="calc-title" tabIndex={-1} className="text-sm font-medium text-mist-200">
          {c.title}
        </h2>
        <RateBadge />
      </div>
      {s.isLive && (s.market.state === "live" || s.market.state === "delayed") && (
        <p className="mt-2 text-sm text-mist-300" data-testid="rate-meta">
          {fmt(c.live.source, { source: c.live.sources[s.market.source] })} · {fmt(c.live.updated, { seconds: String(s.market.ageSec) })}
        </p>
      )}
      {/* live rate is fine, but no network is enabled yet: say so instead of showing an empty choice and "Rp —" */}
      {noNetworks && (
        <div role="status" data-testid="no-networks" className="mt-4 rounded-2xl bg-mist-50/[0.06] p-4 ring-1 ring-inset ring-mist-400">
          <p className="font-semibold text-mist-50">{c.live.noNetworksTitle}</p>
          <p className="mt-1 text-sm text-mist-200">{c.live.noNetworksText}</p>
        </div>
      )}
      {s.paused && (
        <div role="status" data-testid="rate-paused" className="mt-4 rounded-2xl bg-mist-50/[0.06] p-4 ring-1 ring-inset ring-mist-400">
          <p className="font-semibold text-mist-50">{s.market.state === "connecting" ? c.live.connecting : c.live.unavailableTitle}</p>
          <p className="mt-1 text-sm text-mist-200">{s.market.state === "connecting" ? c.live.connectingText : c.live.unavailableText}</p>
        </div>
      )}

      <div className="mt-5 space-y-5">
        <Input
          label={c.send}
          suffix="USDT"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          maxLength={16}
          value={s.typed}
          error={s.error}
          inputClassName="font-dusk-display text-[1.75rem] font-semibold tabular-nums tracking-[-0.02em]"
          hint={s.pricing ? `${c.min} ${formatDecimal(s.pricing.minUsdt, locale)} · ${c.max} ${formatDecimal(s.pricing.maxUsdt, locale)} USDT` : undefined}
          onChange={(e) => s.setTyped(e.target.value)}
        />

        <div className="rounded-2xl bg-mist-50/[0.04] px-4 pb-4 pt-3.5 ring-1 ring-inset ring-mist-50/10">
          <p className="text-sm font-medium text-mist-200">{c.receive}</p>
          <p className="mt-1.5 flex items-baseline justify-between gap-3" aria-live="polite" aria-atomic="true">
            <span className="payout-figure font-dusk-display text-[clamp(2.25rem,9cqi,3.5rem)] font-semibold leading-none tracking-[-0.03em] tabular-nums text-ember-500">
              {q ? <RollingNumber text={formatIdr(q.payoutIdr, locale)} /> : "Rp —"}
            </span>
            <span className="text-sm font-semibold text-mist-200">IDR</span>
          </p>
          {s.atm && (
            <p data-testid="atm-split" className="mt-2 text-sm tabular-nums text-mist-200">
              {s.atm.atmIdr === "0" ? fmt(c.atmTooSmall, { note: formatIdr(s.atm.noteIdr, locale) }) : fmt(c.atmSplit, { atm: formatIdr(s.atm.atmIdr, locale), rest: formatIdr(s.atm.remainderIdr, locale) })}
            </p>
          )}
          {q && (
            <FeeBar
              locale={locale}
              parts={[
                { label: c.estimatedPayout, idr: q.payoutIdr, tone: 0 },
                // a spread of 0 (switched off in Admin) is no line at all, not "0.0%"
                ...(q.spreadIdr !== "0" ? [{ label: c.spread, idr: q.spreadIdr, tone: 1 }] : []),
                { label: c.serviceFee, idr: q.serviceFeeIdr, tone: 2 },
                { label: c.networkFee, idr: q.networkFeeIdr, tone: 3 },
              ]}
            />
          )}
          {/* the promise the breakdown above keeps: every deduction is a line on screen */}
          <p data-testid="no-hidden-fees" className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-mist-50/10 pt-3.5 text-sm">
            <span aria-hidden className="no-hidden-icon relative inline-flex size-6 items-center justify-center rounded-full bg-ember-500/15 text-ember-500">
              <ShieldCheck className="size-3.5" strokeWidth={2.5} />
            </span>
            <span className="font-semibold text-mist-50">{c.noHidden}</span>
            <span className="text-mist-300">{c.noHiddenNote}</span>
          </p>
          <PromoBox />
        </div>

        {/* phones: the default selection is already complete, so Continue comes right after the payout and the options follow it */}
        <div className="lg:hidden">
          <Continue />
        </div>

        <div className="grid gap-5 @lg:grid-cols-2 @lg:gap-4">
          <div>
            {!noNetworks && (
              <Select label={c.network} hint={c.networkHelp} value={s.network?.id ?? ""} onChange={(e) => s.setNetworkId(e.target.value)}>
                {s.networks.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.label} ({n.standard})
                  </option>
                ))}
              </Select>
            )}
            <Link href={localeHref(locale, "/guide")} className="draw-link mt-2 inline-flex min-h-11 items-center text-sm font-medium text-ember-300">
              {c.guideLink}
            </Link>
          </div>

          <div>
            <p id="method-label" className="mb-2 text-sm font-medium text-mist-200">{c.payout}</p>
            <div role="radiogroup" aria-labelledby="method-label" className="grid grid-cols-2 gap-1.5">
              {payoutMethodIds.map((id) => (
                <Choice key={id} group="method-fill" active={id === s.method} onSelect={() => s.setMethod(id)} className="method-chip min-h-12 flex-auto px-3 text-center text-sm font-semibold leading-tight">
                  {c.methods[id]}
                </Choice>
              ))}
            </div>
          </div>
        </div>

        {s.method === "cash" && (
          <div className="area-in">
            <p id="area-label" className="mb-2 text-sm font-medium text-mist-200">{c.location}</p>
            <div role="radiogroup" aria-labelledby="area-label" className="grid grid-cols-1 gap-2 @xs:grid-cols-2">
              {s.deliveryAreas.map((l) => {
                const active = l.slug === s.location?.slug;
                const Arrow = exitArrow[l.slug] ?? ArrowUpRight;
                return (
                  <Choice key={l.slug} group="area-fill" active={active} onSelect={() => s.setArea(l.slug)} className="flex min-h-16 items-center gap-3 px-3.5 py-2.5 text-left">
                    <Arrow aria-hidden strokeWidth={2.25} className="size-5 shrink-0" />
                    <span className="min-w-0">
                      <span className="place block font-dusk-display text-lg font-semibold leading-tight">{s.areaName(l.slug, l.name)}</span>
                      <span className={clsx("block text-sm tabular-nums", active ? "text-night-700" : "text-mist-200")}>{formatIdr(l.courierFeeIdr, locale)}</span>
                    </span>
                  </Choice>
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
