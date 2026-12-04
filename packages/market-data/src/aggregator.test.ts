import { EventEmitter } from "node:events";
import { describe, expect, it } from "vitest";
import { Aggregator, priceOnBasis, toPublicRate } from "./aggregator.js";
import type { AdapterStatus, MarketAdapter, NormalizedTick, SourceId, Transport } from "./types.js";

class FakeAdapter extends EventEmitter implements MarketAdapter {
  tick: NormalizedTick | null = null;
  marketVerified: boolean | null = true;
  constructor(readonly source: SourceId) {
    super();
  }
  set(clock: { t: number }, p: { bid?: string | null; ask?: string | null; last?: string | null; transport?: Transport }) {
    this.tick = { source: this.source, pair: "USDT/IDR", bid: p.bid ?? null, ask: p.ask ?? null, last: p.last ?? null, ts: clock.t, transport: p.transport ?? "ws" };
    this.emit("tick", this.tick);
  }
  async start() {}
  async stop() {}
  latest() {
    return this.tick;
  }
  status(): AdapterStatus {
    return { source: this.source, state: "connected", transport: this.tick?.transport ?? null, lastTickAt: this.tick?.ts ?? null, lastMessageAt: null, lastError: "secret internal error", lastErrorAt: null, reconnectAttempts: 0, connectedSince: null, marketVerified: this.marketVerified, restPollingActive: false, rateLimitedUntil: null };
  }
}

function setup(config = {}) {
  const clock = { t: 1_000_000, now() { return this.t; } };
  const indodax = new FakeAdapter("indodax");
  const toko = new FakeAdapter("tokocrypto");
  const agg = new Aggregator([indodax, toko], config, clock);
  return { clock, indodax, toko, agg };
}

describe("source selection", () => {
  it("uses the primary source on the bid basis by default", () => {
    const { clock, indodax, toko, agg } = setup();
    indodax.set(clock, { bid: "16500", ask: "16505", last: "16502" });
    toko.set(clock, { bid: "16498", ask: "16504" });
    const s = agg.snapshot();
    expect(s).toMatchObject({ status: "ok", rate: "16500", source: "indodax", basis: "bid", degradedReason: null });
  });

  it("falls back to the secondary source when the primary is stale, and marks degraded", () => {
    const { clock, indodax, toko, agg } = setup();
    indodax.set(clock, { bid: "16500", ask: "16505" });
    clock.t += 31_000; // indodax now older than 30 s
    toko.set(clock, { bid: "16498", ask: "16504" });
    expect(agg.snapshot()).toMatchObject({ status: "degraded", rate: "16498", source: "tokocrypto", degradedReason: "BACKUP_SOURCE" });
  });

  it("is degraded (REST_FALLBACK) when the primary only has REST data", () => {
    const { clock, indodax, agg } = setup();
    indodax.set(clock, { bid: "16500", ask: "16505", transport: "rest" });
    expect(agg.snapshot()).toMatchObject({ status: "degraded", degradedReason: "REST_FALLBACK", transport: "rest" });
  });

  it("returns unavailable with no rate when every source is stale (never serves old prices)", () => {
    const { clock, indodax, toko, agg } = setup();
    indodax.set(clock, { bid: "16500", ask: "16505" });
    toko.set(clock, { bid: "16498", ask: "16504" });
    clock.t += 30_001;
    expect(agg.snapshot()).toMatchObject({ status: "unavailable", rate: null, source: null, unavailableReason: "NO_FRESH_DATA" });
  });

  it("is unavailable before any data arrives", () => {
    expect(setup().agg.snapshot()).toMatchObject({ status: "unavailable", rate: null });
  });

  it("freshness boundary: exactly staleMs is still fresh", () => {
    const { clock, indodax, agg } = setup();
    indodax.set(clock, { bid: "16500", ask: "16505" });
    clock.t += 30_000;
    expect(agg.snapshot().status).toBe("ok");
  });

  it("manual mode pins a source and never falls back", () => {
    const { clock, indodax, toko, agg } = setup({ mode: { type: "manual", source: "tokocrypto" } });
    indodax.set(clock, { bid: "16500", ask: "16505" });
    expect(agg.snapshot()).toMatchObject({ status: "unavailable" });
    toko.set(clock, { bid: "16498", ask: "16504" });
    expect(agg.snapshot()).toMatchObject({ status: "ok", source: "tokocrypto", rate: "16498" });
  });

  it("source priority is configurable", () => {
    const { clock, indodax, toko, agg } = setup({ priority: ["tokocrypto", "indodax"] });
    indodax.set(clock, { bid: "16500", ask: "16505" });
    toko.set(clock, { bid: "16498", ask: "16504" });
    expect(agg.snapshot()).toMatchObject({ source: "tokocrypto", status: "ok" });
  });

  it("ignores a source whose market check failed", () => {
    const { clock, indodax, toko, agg } = setup();
    indodax.marketVerified = false;
    indodax.set(clock, { bid: "16500", ask: "16505" });
    toko.set(clock, { bid: "16498", ask: "16504" });
    expect(agg.snapshot()).toMatchObject({ source: "tokocrypto", status: "degraded" });
  });
});

describe("price basis", () => {
  const t = { bid: "16500", ask: "16505", last: "16502" };
  it("supports bid, ask, last and mid", () => {
    expect(priceOnBasis(t, "bid")).toBe("16500");
    expect(priceOnBasis(t, "ask")).toBe("16505");
    expect(priceOnBasis(t, "last")).toBe("16502");
    expect(priceOnBasis(t, "mid")).toBe("16502.5");
  });
  it("rounds mid down to 2 decimals", () => {
    expect(priceOnBasis({ bid: "16500.01", ask: "16500.04", last: null }, "mid")).toBe("16500.02");
    expect(priceOnBasis({ bid: "1.001", ask: "1.002", last: null }, "mid")).toBe("1");
  });
  it("returns null when the needed side is missing", () => {
    expect(priceOnBasis({ bid: null, ask: "1", last: null }, "bid")).toBeNull();
    expect(priceOnBasis({ bid: "1", ask: null, last: null }, "mid")).toBeNull();
  });
  it("an adapter without the configured basis price is not used", () => {
    const { clock, indodax, toko, agg } = setup({ basis: "last" });
    indodax.set(clock, { bid: "16500", ask: "16505" }); // no last
    toko.set(clock, { bid: "16498", ask: "16504", last: "16500" });
    expect(agg.snapshot()).toMatchObject({ source: "tokocrypto", rate: "16500" });
  });
});

describe("plausibility and discrepancy", () => {
  it("rejects a price outside the configured bounds", () => {
    const { clock, indodax, agg } = setup();
    indodax.set(clock, { bid: "165", ask: "170" });
    const s = agg.snapshot();
    expect(s.status).toBe("unavailable");
    expect(s.sources.find((x) => x.source === "indodax")?.invalidReason).toBe("outside plausible price bounds");
  });

  it("reports the discrepancy between two fresh sources without averaging", () => {
    const { clock, indodax, toko, agg } = setup();
    indodax.set(clock, { bid: "16500", ask: "16505" });
    toko.set(clock, { bid: "16400", ask: "16405" });
    const s = agg.snapshot();
    expect(s.rate).toBe("16500"); // primary price, not an average
    expect(s.discrepancy).toMatchObject({ exceedsBand: false, between: ["indodax", "tokocrypto"] });
    expect(s.discrepancy?.pct).toBe("0.6098");
  });

  it("flags a discrepancy beyond the band (warn mode keeps quoting)", () => {
    const { clock, indodax, toko, agg } = setup();
    indodax.set(clock, { bid: "16500", ask: "16505" });
    toko.set(clock, { bid: "16000", ask: "16005" });
    const s = agg.snapshot();
    expect(s.discrepancy?.exceedsBand).toBe(true);
    expect(s.status).toBe("ok");
  });

  it("block mode refuses to quote when sources disagree beyond the band", () => {
    const { clock, indodax, toko, agg } = setup({ discrepancyAction: "block" });
    indodax.set(clock, { bid: "16500", ask: "16505" });
    toko.set(clock, { bid: "16000", ask: "16005" });
    expect(agg.snapshot()).toMatchObject({ status: "unavailable", unavailableReason: "DISCREPANCY", rate: null });
  });

  it("no discrepancy is computed with only one fresh source", () => {
    const { clock, indodax, agg } = setup();
    indodax.set(clock, { bid: "16500", ask: "16505" });
    expect(agg.snapshot().discrepancy).toBeNull();
  });
});

describe("config and public view", () => {
  it("public rate omits errors and per-source internals", () => {
    const { clock, indodax, agg } = setup();
    indodax.set(clock, { bid: "16500", ask: "16505" });
    const pub = toPublicRate(agg.snapshot());
    expect(JSON.stringify(pub)).not.toContain("secret internal error");
    expect(pub).not.toHaveProperty("sources");
    expect(pub).toMatchObject({ status: "ok", rate: "16500", source: "indodax", transport: "ws", ageMs: 0, staleMs: 30_000 });
  });

  it("setConfig rejects values that would disable safety checks", () => {
    const { agg } = setup();
    expect(() => agg.setConfig({ staleMs: 0 })).toThrow();
    expect(() => agg.setConfig({ sanityBandPct: "abc" })).toThrow();
    expect(() => agg.setConfig({ priority: [] })).toThrow();
    expect(() => agg.setConfig({ priceBounds: { min: "10", max: "5" } })).toThrow();
  });

  it("setConfig takes effect immediately (basis switch)", () => {
    const { clock, indodax, agg } = setup();
    indodax.set(clock, { bid: "16500", ask: "16505" });
    agg.setConfig({ basis: "ask" });
    expect(agg.snapshot().rate).toBe("16505");
  });

  it("re-emits ticks from adapters", () => {
    const { clock, indodax, agg } = setup();
    const got: string[] = [];
    agg.on("tick", (t: NormalizedTick) => got.push(t.source));
    indodax.set(clock, { bid: "16500", ask: "16505" });
    expect(got).toEqual(["indodax"]);
  });
});
