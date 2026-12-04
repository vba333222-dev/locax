/**
 * ILLUSTRATIVE PREVIEW DATA. Not production rates, fees or coverage.
 *
 * Until Phase 4 (live market data) and Phase 5/7 (database + admin dashboard) are built, the public
 * pages read these values. They are shaped like the future admin-managed settings so the swap is a
 * data-source change, not a UI change. Every place that shows them is labelled as illustrative.
 */
import type { NetworkFee, PricingConfig } from "@locax/pricing";
import type { Locale } from "@/i18n/config";

/** Placeholder price used only to preview the calculator. NEVER presented as a live rate. */
export const DEMO_RATE = "16500";

export const demoPricingConfig: PricingConfig = {
  feeMode: "DEDUCT_PERCENT",
  servicePercent: "2",
  fixedServiceFeeIdr: "25000",
  minUsdt: "20",
  maxUsdt: "5000",
  minPayoutIdr: "100000",
  spreadPercent: "0.7",
};

export interface NetworkOption {
  id: string;
  label: string;
  standard: string;
  fee: NetworkFee;
}

export const demoNetworks: NetworkOption[] = [
  { id: "trc20", label: "TRON", standard: "TRC-20", fee: { amount: "2", denomination: "USDT" } },
  { id: "bep20", label: "BNB Smart Chain", standard: "BEP-20", fee: { amount: "0.5", denomination: "USDT" } },
];

export type PayoutMethodId = "cash" | "bank" | "ewallet" | "atm";
export const payoutMethodIds: PayoutMethodId[] = ["cash", "bank", "ewallet", "atm"];

export type LocationStatus = "available" | "limited" | "soon";
export interface DemoLocation {
  slug: "kuta" | "denpasar";
  delivery: boolean;
  courierFeeIdr: string;
  eta: Record<Locale, string>;
  status: LocationStatus;
}

export const demoLocations: DemoLocation[] = [
  { slug: "kuta", delivery: true, courierFeeIdr: "50000", eta: { en: "2 to 4 hours", ru: "2–4 часа", zh: "2–4 小时", ja: "2〜4時間" }, status: "available" },
  { slug: "denpasar", delivery: true, courierFeeIdr: "60000", eta: { en: "2 to 4 hours", ru: "2–4 часа", zh: "2–4 小时", ja: "2〜4時間" }, status: "available" },
];
