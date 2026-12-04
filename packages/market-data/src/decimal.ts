import Decimal from "decimal.js";

/** Isolated Decimal clone so global settings elsewhere cannot change our arithmetic. */
export const D = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP });
export type DecimalValue = InstanceType<typeof D>;

const PLAIN = /^\d+(\.\d+)?$/;

/** Accepts a plain positive decimal string or finite number, rejects anything else (exponent notation, NaN, negatives). */
export function toPrice(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const s = typeof value === "number" ? (Number.isFinite(value) ? value.toString() : "") : typeof value === "string" ? value.trim() : "";
  if (!PLAIN.test(s)) return null;
  const d = new D(s);
  return d.gt(0) ? d.toFixed() : null;
}

export function bestBid(levels: unknown[], priceOf: (level: unknown) => unknown): string | null {
  let best: DecimalValue | null = null;
  for (const l of levels) {
    const p = toPrice(priceOf(l));
    if (p && (!best || new D(p).gt(best))) best = new D(p);
  }
  return best ? best.toFixed() : null;
}

export function bestAsk(levels: unknown[], priceOf: (level: unknown) => unknown): string | null {
  let best: DecimalValue | null = null;
  for (const l of levels) {
    const p = toPrice(priceOf(l));
    if (p && (!best || new D(p).lt(best))) best = new D(p);
  }
  return best ? best.toFixed() : null;
}
