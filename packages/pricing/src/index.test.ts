import { describe, expect, it } from "vitest";
import { atmSplit, calculateQuote, groupDigits, type PricingConfig, type QuoteResult } from "./index";

const config: PricingConfig = {
  feeMode: "DEDUCT_PERCENT",
  servicePercent: "2",
  fixedServiceFeeIdr: "25000",
  minUsdt: "20",
  maxUsdt: "5000",
  minPayoutIdr: "100000",
};

function ok(r: QuoteResult) {
  if (!r.ok) throw new Error(`expected ok, got ${r.code}`);
  return r.quote;
}

describe("spec example (illustrative figures only)", () => {
  it("1,000 USDT at 16,500 with 2% and a 2 USDT network fee pays Rp16,137,000", () => {
    const q = ok(
      calculateQuote({
        usdt: "1000",
        rate: "16500",
        config,
        networkFee: { amount: "2", denomination: "USDT" },
        courierFeeIdr: "50000",
      }),
    );
    expect(q.grossIdr).toBe("16500000");
    expect(q.serviceFeeIdr).toBe("330000");
    expect(q.networkFeeIdr).toBe("33000");
    expect(q.payoutIdr).toBe("16137000");
    expect(q.courierFeeIdr).toBe("50000");
    expect(q.usdtToSend).toBe("1000");
  });
});

describe("fee modes", () => {
  const base = { usdt: "1000", rate: "16500", networkFee: { amount: "33000", denomination: "IDR" as const } };

  it("FIXED charges the fixed fee regardless of amount", () => {
    const q = ok(calculateQuote({ ...base, config: { ...config, feeMode: "FIXED" } }));
    expect(q.serviceFeeIdr).toBe("25000");
    expect(q.servicePercent).toBeNull();
    expect(q.payoutIdr).toBe(String(16500000 - 25000 - 33000));
  });

  it("ADD_PERCENT does not reduce payout and asks for extra USDT instead", () => {
    const q = ok(calculateQuote({ ...base, config: { ...config, feeMode: "ADD_PERCENT" } }));
    expect(q.serviceFeeIdr).toBe("330000");
    expect(q.payoutIdr).toBe("16467000"); // gross - network only
    expect(q.usdtToSend).toBe("1020"); // 1000 + 330000/16500
  });
});

describe("network fee denomination", () => {
  it("converts a USDT fee at the quote rate and rounds up", () => {
    const q = ok(
      calculateQuote({ usdt: "100", rate: "16333.3", config, networkFee: { amount: "1.5", denomination: "USDT" } }),
    );
    expect(q.networkFeeIdr).toBe("24500"); // 1.5 x 16333.3 = 24499.95 -> up
  });
  it("uses an IDR fee as is", () => {
    const q = ok(calculateQuote({ usdt: "100", rate: "16500", config, networkFee: { amount: "12000", denomination: "IDR" } }));
    expect(q.networkFeeIdr).toBe("12000");
  });
});

describe("rounding", () => {
  it("rounds gross down and service fee up to whole rupiah, and lines add up exactly", () => {
    const q = ok(calculateQuote({ usdt: "33.333333", rate: "16123.7", config, networkFee: { amount: "0", denomination: "IDR" } }));
    const gross = BigInt(q.grossIdr);
    expect(q.grossIdr).toBe("537456"); // 537456.66 -> down
    expect(q.serviceFeeIdr).toBe("10750"); // 10749.12 -> up
    expect(BigInt(q.payoutIdr)).toBe(gross - BigInt(q.serviceFeeIdr) - BigInt(q.networkFeeIdr));
  });
  it("has no floating point drift on classic 0.1 + 0.2 style inputs", () => {
    const q = ok(calculateQuote({ usdt: "0.3", rate: "100000", config: { ...config, minUsdt: "0", minPayoutIdr: "0" }, networkFee: { amount: "0", denomination: "IDR" } }));
    expect(q.grossIdr).toBe("30000");
  });
});

describe("limits and validation", () => {
  const n = { amount: "1", denomination: "USDT" as const };
  it("rejects below minimum", () => {
    const r = calculateQuote({ usdt: "10", rate: "16500", config, networkFee: n });
    expect(r).toMatchObject({ ok: false, code: "BELOW_MIN", limit: "20" });
  });
  it("rejects above maximum", () => {
    const r = calculateQuote({ usdt: "5000.01", rate: "16500", config, networkFee: n });
    expect(r).toMatchObject({ ok: false, code: "ABOVE_MAX", limit: "5000" });
  });
  it("accepts exactly the minimum and the maximum", () => {
    expect(calculateQuote({ usdt: "20", rate: "16500", config, networkFee: n }).ok).toBe(true);
    expect(calculateQuote({ usdt: "5000", rate: "16500", config, networkFee: n }).ok).toBe(true);
  });
  it("rejects payout below the configured minimum", () => {
    const r = calculateQuote({ usdt: "20", rate: "16500", config: { ...config, minPayoutIdr: "400000" }, networkFee: n });
    expect(r).toMatchObject({ ok: false, code: "PAYOUT_TOO_LOW" });
  });
  it("rejects a network fee that wipes out the payout", () => {
    const r = calculateQuote({ usdt: "20", rate: "16500", config: { ...config, minPayoutIdr: "0" }, networkFee: { amount: "25", denomination: "USDT" } });
    expect(r).toMatchObject({ ok: false, code: "PAYOUT_TOO_LOW" });
  });
  it.each(["", "abc", "-5", "1e3", "1,000", "0", " "])("rejects invalid amount %j", (bad) => {
    expect(calculateQuote({ usdt: bad, rate: "16500", config, networkFee: n })).toMatchObject({ ok: false, code: "INVALID_AMOUNT" });
  });
  it.each(["0", "-1", "NaN", "Infinity", ""])("rejects invalid rate %j", (bad) => {
    expect(calculateQuote({ usdt: "100", rate: bad, config, networkFee: n })).toMatchObject({ ok: false, code: "INVALID_RATE" });
  });
  it("rejects inconsistent config (min > max, fee >= 100%)", () => {
    expect(calculateQuote({ usdt: "100", rate: "16500", config: { ...config, minUsdt: "9000" }, networkFee: n })).toMatchObject({ code: "INVALID_CONFIG" });
    expect(calculateQuote({ usdt: "100", rate: "16500", config: { ...config, servicePercent: "100" }, networkFee: n })).toMatchObject({ code: "INVALID_CONFIG" });
  });
});

describe("courier fee", () => {
  it("is reported separately and never changes the payout", () => {
    const n = { amount: "1", denomination: "USDT" as const };
    const a = ok(calculateQuote({ usdt: "100", rate: "16500", config, networkFee: n }));
    const b = ok(calculateQuote({ usdt: "100", rate: "16500", config, networkFee: n, courierFeeIdr: "75000" }));
    expect(a.courierFeeIdr).toBe("0");
    expect(b.courierFeeIdr).toBe("75000");
    expect(b.payoutIdr).toBe(a.payoutIdr);
  });
});

describe("groupDigits", () => {
  it("groups with the requested separator", () => {
    expect(groupDigits("16137000", ",")).toBe("16,137,000");
    expect(groupDigits("16137000", ".")).toBe("16.137.000");
    expect(groupDigits("999", ".")).toBe("999");
    expect(groupDigits("1000", ".")).toBe("1.000");
  });
});

describe("rate spread", () => {
  const input = { usdt: "1000", rate: "16500", networkFee: { amount: "2", denomination: "USDT" as const } };
  it("0.7% of the converted amount is its own line, rounded up, and comes off the payout", () => {
    const q = ok(calculateQuote({ ...input, config: { ...config, spreadPercent: "0.7" } }));
    expect(q.grossIdr).toBe("16500000");
    expect(q.spreadPercent).toBe("0.7");
    expect(q.spreadIdr).toBe("115500");
    expect(q.serviceFeeIdr).toBe("330000");
    expect(q.payoutIdr).toBe("16021500");
  });
  it("rounds a fractional spread up so the line is never smaller than charged", () => {
    const q = ok(calculateQuote({ ...input, usdt: "33.33", config: { ...config, spreadPercent: "0.7" } }));
    // 33.33 x 16500 = 549,945 -> 0.7% = 3,849.615 -> 3,850
    expect(q.spreadIdr).toBe("3850");
  });
  it("is zero when the config has none (older saved configs)", () => {
    const q = ok(calculateQuote({ ...input, config }));
    expect(q.spreadIdr).toBe("0");
    expect(q.payoutIdr).toBe("16137000");
  });
  it("also comes off the payout in ADD_PERCENT mode", () => {
    const q = ok(calculateQuote({ ...input, config: { ...config, feeMode: "ADD_PERCENT", spreadPercent: "0.7" } }));
    expect(q.payoutIdr).toBe(String(16500000 - 115500 - 33000));
  });
  it("refuses a spread of 100% or more", () => {
    const r = calculateQuote({ ...input, config: { ...config, spreadPercent: "100" } });
    expect(r.ok ? "ok" : r.code).toBe("INVALID_CONFIG");
  });
});

describe("promo", () => {
  const input = { usdt: "1000", rate: "16500", networkFee: { amount: "2", denomination: "USDT" as const }, config: { ...config, spreadPercent: "0.7" } };
  it("a percentage gives back that share of the service fee, rounded down, added to the payout", () => {
    const q = ok(calculateQuote({ ...input, promo: { kind: "percent", value: "50" } }));
    expect(q.promoIdr).toBe("165000");
    expect(q.payoutIdr).toBe(String(16021500 + 165000));
  });
  it("100% makes the service fee free", () => {
    const q = ok(calculateQuote({ ...input, promo: { kind: "percent", value: "100" } }));
    expect(q.promoIdr).toBe(q.serviceFeeIdr);
  });
  it("an IDR bonus is added as is", () => {
    const q = ok(calculateQuote({ ...input, promo: { kind: "idr", value: "50000" } }));
    expect(q.promoIdr).toBe("50000");
    expect(q.payoutIdr).toBe(String(16021500 + 50000));
  });
  it("an IDR bonus never exceeds what the order earns (service fee + spread)", () => {
    const q = ok(calculateQuote({ ...input, usdt: "20", promo: { kind: "idr", value: "1000000" } }));
    expect(q.promoIdr).toBe(String(Number(q.serviceFeeIdr) + Number(q.spreadIdr)));
  });
  it("no promo means 0", () => {
    expect(ok(calculateQuote(input)).promoIdr).toBe("0");
  });
  it("refuses a nonsense promo", () => {
    for (const promo of [{ kind: "percent" as const, value: "0" }, { kind: "percent" as const, value: "101" }, { kind: "idr" as const, value: "-5" }]) {
      const r = calculateQuote({ ...input, promo });
      expect(r.ok ? "ok" : r.code).toBe("INVALID_CONFIG");
    }
  });
});

describe("atmSplit", () => {
  it("splits into whole notes and a remainder", () => {
    expect(atmSplit("18012050", "100000")).toEqual({ atmIdr: "18000000", remainderIdr: "12050" });
    expect(atmSplit("18050000", "50000")).toEqual({ atmIdr: "18050000", remainderIdr: "0" });
  });
  it("below one note the ATM part is 0", () => expect(atmSplit("99999", "100000")).toEqual({ atmIdr: "0", remainderIdr: "99999" }));
  it("rejects a bad note or a non-integer amount", () => {
    expect(() => atmSplit("100", "0")).toThrow();
    expect(() => atmSplit("100.5", "50000")).toThrow();
  });
});
