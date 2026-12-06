import { calculateQuote, type FeeDenomination, type NetworkFee, type QuoteBreakdown } from "@locax/pricing";
import { getSetting, locations, networks, snapshotRate, type RateInput } from "@locax/db";
import { eq } from "drizzle-orm";
import { WORKER_URL, getRateMode } from "@/lib/rate-server";
import { getDb } from "@/lib/server/app";

export const EXAMPLE_USDT = ["100", "500", "1000"] as const;

export type RateSnapshot = {
  rate: string;
  source: string;
  at: number;
  servicePercent: string | null;
  spreadPercent: string;
  network: { label: string; standard: string; fee: NetworkFee };
  /** One quote per EXAMPLE_USDT amount, on the network that pays the most; null when the amount is outside the limits. */
  examples: Array<{ usdt: string; quote: QuoteBreakdown | null }>;
  couriers: Array<{ slug: string; name: string; feeIdr: string }>;
};

/**
 * The live rate and real fees for server-rendered pages (rate page, comparison page), so crawlers see numbers.
 * Null in demo mode, without a database, or when the feed is down or stale: pages then show no number at all.
 */
export async function rateSnapshot(): Promise<RateSnapshot | null> {
  const db = getDb();
  if (!db || getRateMode() !== "live") return null;
  try {
    // ISR-friendly fetch: a no-store fetch would turn the whole page dynamic.
    const res = await fetch(`${WORKER_URL}/v1/rate`, { signal: AbortSignal.timeout(2000), next: { revalidate: 60 } });
    if (!res.ok) return null;
    const r = (await res.json()) as RateInput & { generatedAt?: number };
    const rate = snapshotRate(r);
    if (!rate) return null;
    const [pricing, nets, locs] = await Promise.all([
      getSetting(db, "pricing"),
      db.select().from(networks).where(eq(networks.enabled, true)),
      db.select().from(locations).where(eq(locations.enabled, true)),
    ]);
    if (!nets.length) return null;
    const quoteOn = (usdt: string, n: (typeof nets)[number]) => {
      const q = calculateQuote({ usdt, rate, config: pricing, networkFee: { amount: n.feeAmount, denomination: n.feeDenomination as FeeDenomination } });
      return q.ok ? q.quote : null;
    };
    const payout = (q: QuoteBreakdown | null) => (q ? BigInt(q.payoutIdr) : -1n);
    const best = nets.reduce((a, b) => (payout(quoteOn("500", b)) > payout(quoteOn("500", a)) ? b : a));
    const sample = quoteOn("500", best);
    return {
      rate,
      source: r.source ?? "",
      at: r.generatedAt ?? Date.now(),
      servicePercent: pricing.feeMode === "FIXED" ? null : pricing.servicePercent,
      spreadPercent: sample?.spreadPercent ?? pricing.spreadPercent ?? "0",
      network: { label: best.label, standard: best.standard, fee: { amount: best.feeAmount, denomination: best.feeDenomination as FeeDenomination } },
      examples: EXAMPLE_USDT.map((usdt) => ({ usdt, quote: quoteOn(usdt, best) })),
      couriers: locs.filter((l) => l.delivery).map((l) => ({ slug: l.slug, name: l.name, feeIdr: l.courierFeeIdr })),
    };
  } catch {
    return null;
  }
}
