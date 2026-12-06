"use client";

import { calculateQuote, type QuoteResult } from "@locax/pricing";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { parseAmount } from "./amount";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { useConfig } from "@/hooks/useConfig";
import { useRate } from "@/hooks/useRate";
import { fmt, formatDecimal, formatIdr } from "@/i18n";
import { DEMO_RATE, demoLocations, demoNetworks, demoPricingConfig, payoutMethodIds, type PayoutMethodId } from "@/lib/demo-config";
import { atmPreview } from "./atm";
import { offeredMethods, pickMethod } from "./methods";

type Props = {
  locale: Locale;
  /** Only what the calculator, fee board and areas read: the whole dictionary would ship every page's copy to the browser. */
  dict: Pick<Dictionary, "calc" | "home" | "locations">;
  /** Where Continue goes while ordering is closed (a section of the same page). */
  continueHref: string;
  /** Order form URL, used only when the server says ordering is open. */
  orderHref: string;
  /** "demo" uses the fixed placeholder rate with a permanent badge. "live" reads the market worker and never falls back to the demo rate. */
  rateMode: "demo" | "live";
  /** Cash delivery area chosen on arrival (an area's own page); a shared link's ?area= still wins. */
  area?: string;
  children: ReactNode;
};

function useQuoteState({ locale, dict, continueHref, orderHref, rateMode, area: initialArea }: Omit<Props, "children">) {
  const c = dict.calc;
  const isLive = rateMode === "live";
  const market = useRate(isLive);
  // In live mode the rate is null whenever there is no fresh price; the demo rate is never used as a fallback.
  const rate: string | null = isLive ? market.rate : DEMO_RATE;
  const [typed, setTypedRaw] = useState("1000");
  const amount = parseAmount(typed, locale); // null means unreadable, never a guess
  const touched = useRef(false);
  const [networkId, setNetworkIdRaw] = useState(demoNetworks[0]!.id);
  const [chosenMethod, setMethodRaw] = useState<PayoutMethodId>("cash");
  const [area, setAreaRaw] = useState<string>(initialArea ?? demoLocations.filter((l) => l.delivery)[0]!.slug);
  // a promo the server said yes to; the order checks it again (quota, once per contact)
  const [promo, setPromo] = useState<AppliedPromo | null>(null);
  const touch = <T,>(set: (v: T) => void) => (v: T) => {
    touched.current = true;
    set(v);
  };

  // A shared link carries the selection in the query. Unknown values fall back to the defaults.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const usdt = q.get("usdt");
    if (usdt !== null) setTypedRaw(usdt.slice(0, 16));
    const n = q.get("network");
    if (n) setNetworkIdRaw(n);
    const m = payoutMethodIds.find((id) => id === q.get("method"));
    if (m) setMethodRaw(m);
    const a = q.get("area");
    if (a) setAreaRaw(a);
    // a promo link (?promo=WELCOME) applies itself once the live config is known
    const pc = q.get("promo");
    if (pc && isLive) void checkPromo(pc, usdt ?? "1000").then((r) => "promo" in r && setPromo(r.promo));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Demo mode uses the illustrative demo config. Live mode uses ONLY the admin-managed config from the server.
  const live = useConfig(isLive);
  const conf = isLive
    ? live.config && {
        pricing: live.config.pricing,
        ordersOpen: live.config.ordersOpen,
        networks: live.config.ordersOpen ? live.config.networks.filter((n) => n.orderable) : live.config.networks,
        locations: live.config.locations.map((l) => ({ slug: l.slug, name: l.name, delivery: l.delivery, courierFeeIdr: l.courierFeeIdr })),
      }
    : { pricing: demoPricingConfig, ordersOpen: false, networks: demoNetworks.map((n) => ({ ...n, orderable: false })), locations: demoLocations.map((l) => ({ slug: l.slug as string, name: "", delivery: l.delivery, courierFeeIdr: l.courierFeeIdr })) };
  // methods switched off in Admin are not offered; a choice that was switched off falls back to the first offered one
  const methods = offeredMethods(isLive ? live.config?.payoutMethods : undefined);
  const method = pickMethod(chosenMethod, methods);
  const networks = conf?.networks ?? [];
  const deliveryAreas = (conf?.locations ?? []).filter((l) => l.delivery);
  const network = networks.find((n) => n.id === networkId) ?? networks[0];
  const location = deliveryAreas.find((l) => l.slug === area) ?? deliveryAreas[0];
  const pricing = conf?.pricing ?? null;
  const courierFee = method === "cash" && location ? location.courierFeeIdr : "0";
  const areaName = (slug: string, fallback = slug) => (dict.locations.items as Record<string, { name: string } | undefined>)[slug]?.name ?? fallback;

  // below the promo's minimum the quote is shown without it (and the promo line says why)
  const promoApplies = !!promo && !!amount && Number(amount) >= Number(promo.minUsdt);
  const result: QuoteResult | null = useMemo(() => {
    if (!amount || rate === null || !pricing || !network) return null;
    return calculateQuote({ usdt: amount, rate, config: pricing, networkFee: network.fee, courierFeeIdr: courierFee, ...(promo && promoApplies ? { promo: { kind: promo.kind, value: promo.value } } : {}) });
  }, [amount, rate, network, courierFee, pricing, promo, promoApplies]);

  const error = useMemo(() => {
    if (amount === null) return c.errors.invalid;
    if (amount && Number(amount) === 0 && pricing) return fmt(c.errors.belowMin, { limit: formatDecimal(pricing.minUsdt, locale) });
    if (!result || result.ok) return undefined;
    switch (result.code) {
      case "BELOW_MIN":
        return fmt(c.errors.belowMin, { limit: formatDecimal(result.limit ?? "", locale) });
      case "ABOVE_MAX":
        return fmt(c.errors.aboveMax, { limit: formatDecimal(result.limit ?? "", locale) });
      case "PAYOUT_TOO_LOW":
        return fmt(c.errors.payoutLow, { limit: formatIdr(result.limit ?? "0", locale).slice(2) });
      default:
        return c.errors.invalid;
    }
  }, [amount, pricing, result, c, locale]);

  const q = result?.ok ? result.quote : null;
  const accounts = isLive && !!live.config?.accounts;
  const atm = atmPreview({ payoutIdr: q?.payoutIdr ?? null, method, accounts, noteIdr: live.config?.atmNoteIdr });
  const paused = isLive && (rate === null || !conf);
  const orderingOpen = isLive && !!conf?.ordersOpen;
  const selection = network ? `?${new URLSearchParams({ usdt: amount ?? "", network: network.id, method, ...(method === "cash" && location ? { area: location.slug } : {}), ...(promo && promoApplies ? { promo: promo.code } : {}) }).toString()}` : "";
  const href = orderingOpen && network ? `${orderHref}${selection}` : continueHref;
  // keep the visitor's choices in the address, so Back and reload restore them
  useEffect(() => {
    if (touched.current && selection) window.history.replaceState(null, "", window.location.pathname + selection);
  }, [selection]);

  const badge = !isLive
    ? { text: c.demoBadge, tone: "demo" as const }
    : market.state === "live"
      ? { text: c.live.live, tone: "live" as const }
      : market.state === "delayed"
        ? { text: c.live.delayed, tone: "delayed" as const }
        : market.state === "connecting"
          ? { text: c.live.connecting, tone: "pending" as const }
          : { text: c.live.unavailable, tone: "down" as const };

  return {
    locale, dict, c, isLive, market, rate, badge,
    typed, setTyped: touch(setTypedRaw), amount, error,
    networks, network, setNetworkId: touch(setNetworkIdRaw),
    method, methods, setMethod: touch(setMethodRaw),
    deliveryAreas, location, setArea: touch(setAreaRaw), areaName,
    pricing, mode: pricing?.feeMode ?? "DEDUCT_PERCENT", q, paused, orderingOpen, href,
    promo, promoApplies, setPromo, checkPromo, promosAvailable: isLive,
    accounts, atm,
  };
}

export type QuoteState = ReturnType<typeof useQuoteState>;

export type AppliedPromo = { code: string; title: string; kind: "percent" | "idr"; value: string; minUsdt: string };
export type PromoReason = "UNKNOWN" | "EXPIRED" | "USED_UP" | "MIN_AMOUNT" | "ALREADY_USED" | "RATE_LIMITED" | "NETWORK";

/** Ask the server whether a code applies to this amount. Never throws: a network failure is a reason too. */
export async function checkPromo(code: string, usdt: string): Promise<{ promo: AppliedPromo } | { reason: PromoReason; minUsdt?: string }> {
  try {
    const r = await fetch("/api/promo/check", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, usdt: /^\d{1,9}(\.\d{1,6})?$/.test(usdt) ? usdt : "0" }) });
    const b = await r.json().catch(() => ({}));
    if (r.ok) return { promo: b as AppliedPromo };
    return { reason: (b.error as PromoReason) ?? "UNKNOWN", minUsdt: b.minUsdt };
  } catch {
    return { reason: "NETWORK" };
  }
}
const Ctx = createContext<QuoteState | null>(null);

/** One quote for the whole page: the hero calculator, the fee board and the exit boards all read and write it. */
export function QuoteProvider({ children, ...props }: Props) {
  return <Ctx.Provider value={useQuoteState(props)}>{children}</Ctx.Provider>;
}

export function useQuote(): QuoteState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useQuote must be used inside QuoteProvider");
  return v;
}

/** Arrow keys move between the options of a radio row, as a native radio group would. */
export function radioArrows(e: KeyboardEvent<HTMLButtonElement>) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const items = Array.from(e.currentTarget.parentElement?.children ?? []) as HTMLButtonElement[];
  const next = items[(items.indexOf(e.currentTarget) + step + items.length) % items.length];
  next?.click();
  next?.focus();
}
