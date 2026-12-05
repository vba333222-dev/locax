/**
 * LocaX pricing engine.
 *
 * Pure functions, no I/O, no floating point: every amount is a decimal string in and out
 * (decimal.js internally). All commercial values arrive through `PricingConfig` so the
 * operator can change them from the admin dashboard without a code change.
 *
 * Assumptions (documented in docs/ARCHITECTURE.md, all can be changed in config):
 *  - Gross = USDT x rate, rounded DOWN to a whole rupiah.
 *  - Service fee and network fee are rounded UP to a whole rupiah, so the customer is never
 *    shown a fee smaller than what is actually charged. Payout is computed from the rounded
 *    components, so the displayed lines always add up exactly.
 *  - Rate spread (spreadPercent of gross, rounded UP) is its own line and comes off the payout in every
 *    fee mode, like the network fee. Missing in a config means 0 (configs saved before it existed).
 *  - Promo (optional): "percent" gives back that share of the service fee (rounded DOWN), "idr" a fixed amount
 *    capped at service fee + spread, so a promo never costs more than the order earns. Added to the payout.
 *  - Courier fee is shown separately and is NOT deducted from the payout (settled separately).
 *  - ADD_PERCENT: the service fee does not reduce the payout. The customer instead sends
 *    extra USDT (service fee / rate, rounded up to 6 decimals) and `usdtToSend` reports the total.
 */
import Decimal from "decimal.js";

// Local clone so we never touch global Decimal settings used elsewhere.
const D = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP });

export type FeeMode = "DEDUCT_PERCENT" | "ADD_PERCENT" | "FIXED";
export type FeeDenomination = "USDT" | "IDR";

export interface PricingConfig {
  feeMode: FeeMode;
  /** Percent as a decimal string, "2" means 2 percent. Used by DEDUCT_PERCENT and ADD_PERCENT. */
  servicePercent: string;
  /** Used by FIXED mode, in IDR. */
  fixedServiceFeeIdr: string;
  minUsdt: string;
  maxUsdt: string;
  /** Minimum payout in IDR after all deductions. */
  minPayoutIdr: string;
  /** Rate spread as a percent of the converted amount, "0.7" means 0.7 percent. Missing = 0. */
  spreadPercent?: string;
}

export interface NetworkFee {
  amount: string;
  denomination: FeeDenomination;
}

export interface QuoteInput {
  /** USDT the customer wants to exchange. */
  usdt: string;
  /** USDT/IDR rate chosen by the market-data layer. */
  rate: string;
  config: PricingConfig;
  networkFee: NetworkFee;
  /** Courier fee in IDR, 0 or omitted when the payout method has none. */
  courierFeeIdr?: string;
  /** A promo the server has already checked (code, quota, dates are not this engine's business). */
  promo?: Promo;
}

export interface Promo {
  kind: "percent" | "idr";
  /** percent: 1..100 of the service fee; idr: a whole amount >= 1. */
  value: string;
}

export interface QuoteBreakdown {
  usdt: string;
  rate: string;
  grossIdr: string;
  /** Rate spread in IDR, a separate line deducted from the payout. */
  spreadIdr: string;
  spreadPercent: string;
  serviceFeeIdr: string;
  serviceFeeMode: FeeMode;
  servicePercent: string | null;
  networkFeeIdr: string;
  networkFeeOriginal: NetworkFee;
  /** Promo amount in IDR added to the payout ("0" without a promo). */
  promoIdr: string;
  /** IDR the customer receives. */
  payoutIdr: string;
  courierFeeIdr: string;
  /** USDT the customer must send (equals `usdt` except in ADD_PERCENT mode). */
  usdtToSend: string;
}

export type QuoteErrorCode =
  | "INVALID_AMOUNT"
  | "INVALID_RATE"
  | "INVALID_CONFIG"
  | "BELOW_MIN"
  | "ABOVE_MAX"
  | "PAYOUT_TOO_LOW";

export type QuoteResult =
  | { ok: true; quote: QuoteBreakdown }
  | { ok: false; code: QuoteErrorCode; message: string; limit?: string };

function parse(value: string | undefined, allowZero: boolean): Decimal | null {
  if (value === undefined || value === null) return null;
  const s = String(value).trim();
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const d = new D(s);
  if (!d.isFinite() || d.isNegative()) return null;
  if (!allowZero && d.isZero()) return null;
  return d;
}

const fail = (code: QuoteErrorCode, message: string, limit?: string): QuoteResult => ({ ok: false, code, message, limit });

const idr = (d: Decimal) => d.toFixed(0);

export function calculateQuote(input: QuoteInput): QuoteResult {
  const { config } = input;

  const usdt = parse(input.usdt, false);
  if (!usdt) return fail("INVALID_AMOUNT", "Amount must be a positive number.");
  const rate = parse(input.rate, false);
  if (!rate) return fail("INVALID_RATE", "Rate must be a positive number.");

  const minUsdt = parse(config.minUsdt, true);
  const maxUsdt = parse(config.maxUsdt, false);
  const minPayout = parse(config.minPayoutIdr, true);
  const pct = parse(config.servicePercent, true);
  const fixedFee = parse(config.fixedServiceFeeIdr, true);
  const netAmount = parse(input.networkFee.amount, true);
  const courier = parse(input.courierFeeIdr ?? "0", true);
  const spreadPct = parse(config.spreadPercent ?? "0", true);
  if (!minUsdt || !maxUsdt || !minPayout || !pct || !fixedFee || !netAmount || !courier || !spreadPct || minUsdt.gt(maxUsdt) || pct.gte(100) || spreadPct.gte(100)) {
    return fail("INVALID_CONFIG", "Pricing configuration is invalid.");
  }

  if (usdt.lt(minUsdt)) return fail("BELOW_MIN", "Amount is below the minimum.", minUsdt.toFixed());
  if (usdt.gt(maxUsdt)) return fail("ABOVE_MAX", "Amount is above the maximum.", maxUsdt.toFixed());

  const gross = usdt.mul(rate).toDecimalPlaces(0, Decimal.ROUND_DOWN);
  const spread = gross.mul(spreadPct).div(100).toDecimalPlaces(0, Decimal.ROUND_UP);

  let service: Decimal;
  switch (config.feeMode) {
    case "DEDUCT_PERCENT":
    case "ADD_PERCENT":
      service = gross.mul(pct).div(100).toDecimalPlaces(0, Decimal.ROUND_UP);
      break;
    case "FIXED":
      service = fixedFee.toDecimalPlaces(0, Decimal.ROUND_UP);
      break;
    default:
      return fail("INVALID_CONFIG", "Unknown fee mode.");
  }

  const network =
    input.networkFee.denomination === "USDT"
      ? netAmount.mul(rate).toDecimalPlaces(0, Decimal.ROUND_UP)
      : netAmount.toDecimalPlaces(0, Decimal.ROUND_UP);

  const deductsService = config.feeMode !== "ADD_PERCENT";
  let promo = new D(0);
  if (input.promo) {
    const v = parse(input.promo.value, false);
    if (!v || (input.promo.kind === "percent" && v.gt(100)) || (input.promo.kind !== "percent" && input.promo.kind !== "idr")) return fail("INVALID_CONFIG", "Promo is invalid.");
    promo = input.promo.kind === "percent" ? service.mul(v).div(100).toDecimalPlaces(0, Decimal.ROUND_DOWN) : D.min(v.toDecimalPlaces(0, Decimal.ROUND_DOWN), service.plus(spread));
  }

  const payout = (deductsService ? gross.minus(service) : gross).minus(spread).minus(network).plus(promo);

  if (payout.lt(minPayout) || payout.lte(0)) {
    return fail("PAYOUT_TOO_LOW", "Payout after fees is below the minimum.", minPayout.toFixed(0));
  }

  const usdtToSend = deductsService ? usdt : usdt.plus(service.div(rate).toDecimalPlaces(6, Decimal.ROUND_UP));

  return {
    ok: true,
    quote: {
      usdt: usdt.toFixed(),
      rate: rate.toFixed(),
      grossIdr: idr(gross),
      spreadIdr: idr(spread),
      spreadPercent: spreadPct.toFixed(),
      serviceFeeIdr: idr(service),
      serviceFeeMode: config.feeMode,
      servicePercent: config.feeMode === "FIXED" ? null : pct.toFixed(),
      networkFeeIdr: idr(network),
      networkFeeOriginal: { amount: netAmount.toFixed(), denomination: input.networkFee.denomination },
      promoIdr: idr(promo),
      payoutIdr: idr(payout),
      courierFeeIdr: idr(courier.toDecimalPlaces(0, Decimal.ROUND_UP)),
      usdtToSend: usdtToSend.toFixed(),
    },
  };
}

/** Group an integer decimal string for display, e.g. "16500000" -> "16,500,000" (sep ".") for Indonesian. No floats involved. */
export function groupDigits(intString: string, separator: "," | "."): string {
  const neg = intString.startsWith("-");
  const digits = neg ? intString.slice(1) : intString;
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  return (neg ? "-" : "") + grouped;
}

/** A cardless ATM pays whole banknotes only: the largest multiple of `noteIdr` within the payout, and what is left over. */
export function atmSplit(payoutIdr: string, noteIdr: string): { atmIdr: string; remainderIdr: string } {
  if (!/^\d+$/.test(payoutIdr) || !/^\d+$/.test(noteIdr) || noteIdr.replace(/^0+/, "") === "") throw new Error("atmSplit: whole IDR amounts and a positive note");
  const p = new Decimal(payoutIdr);
  const atm = p.div(noteIdr).floor().mul(noteIdr);
  return { atmIdr: atm.toFixed(0), remainderIdr: p.minus(atm).toFixed(0) };
}
