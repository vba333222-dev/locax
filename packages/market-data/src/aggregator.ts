import { EventEmitter } from "node:events";
import { D } from "./decimal.js";
import { systemClock, type AdapterStatus, type Clock, type MarketAdapter, type NormalizedTick, type PriceBasis, type SourceId, type Transport } from "./types.js";

export type SourceMode = { type: "auto" } | { type: "manual"; source: SourceId };

export interface AggregatorConfig {
  /** First entry is the primary source. Anything listed here and healthy can serve as fallback. */
  priority: SourceId[];
  /** "manual" pins one source and never falls back. */
  mode: SourceMode;
  basis: PriceBasis;
  /** A tick older than this is not used. Brief default: 30 s. */
  staleMs: number;
  /** Sources that disagree by more than this percent are flagged. Decimal string, e.g. "2". */
  sanityBandPct: string;
  /** What to do when both sources are fresh but disagree beyond the band. */
  discrepancyAction: "warn" | "block";
  /** Absolute plausibility bounds for USDT/IDR. Ticks outside are ignored (guards against garbage data). */
  priceBounds: { min: string; max: string };
}

export const defaultAggregatorConfig: AggregatorConfig = {
  priority: ["indodax", "tokocrypto"],
  mode: { type: "auto" },
  basis: "bid",
  staleMs: 30_000,
  sanityBandPct: "2",
  discrepancyAction: "warn",
  priceBounds: { min: "5000", max: "50000" },
};

export type RateStatus = "ok" | "degraded" | "unavailable";
export type UnavailableReason = "NO_FRESH_DATA" | "DISCREPANCY" | "NO_SOURCES";
export type DegradedReason = "BACKUP_SOURCE" | "REST_FALLBACK";

export interface SourceView {
  source: SourceId;
  state: AdapterStatus["state"];
  transport: Transport | null;
  bid: string | null;
  ask: string | null;
  last: string | null;
  /** Price on the configured basis, null if unavailable. */
  basisPrice: string | null;
  ageMs: number | null;
  fresh: boolean;
  valid: boolean;
  invalidReason: string | null;
  lastError: string | null;
  lastErrorAt: number | null;
  reconnectAttempts: number;
  restPollingActive: boolean;
  marketVerified: boolean | null;
  rateLimitedUntil: number | null;
}

/** Full snapshot for admin/monitoring. Never sent to customers as is. */
export interface RateSnapshot {
  pair: "USDT/IDR";
  status: RateStatus;
  unavailableReason: UnavailableReason | null;
  degradedReason: DegradedReason | null;
  basis: PriceBasis;
  /** The rate to quote with, or null when status is "unavailable". Decimal string. */
  rate: string | null;
  source: SourceId | null;
  transport: Transport | null;
  /** When the selected tick was received. */
  updatedAt: number | null;
  ageMs: number | null;
  staleMs: number;
  generatedAt: number;
  mode: SourceMode;
  priority: SourceId[];
  discrepancy: { pct: string; exceedsBand: boolean; between: [SourceId, SourceId] } | null;
  sources: SourceView[];
}

/** What customers' browsers receive: no error strings, no internals. */
export interface PublicRate {
  status: RateStatus;
  unavailableReason: UnavailableReason | null;
  degradedReason: DegradedReason | null;
  pair: "USDT/IDR";
  basis: PriceBasis;
  rate: string | null;
  source: SourceId | null;
  transport: Transport | null;
  /** Age at generation time. Clients add the time since they received it. */
  ageMs: number | null;
  staleMs: number;
  generatedAt: number;
}

export function toPublicRate(s: RateSnapshot): PublicRate {
  return {
    status: s.status,
    unavailableReason: s.unavailableReason,
    degradedReason: s.degradedReason,
    pair: s.pair,
    basis: s.basis,
    rate: s.rate,
    source: s.source,
    transport: s.transport,
    ageMs: s.ageMs,
    staleMs: s.staleMs,
    generatedAt: s.generatedAt,
  };
}

/** Price on a basis. Mid is rounded DOWN to 2 decimals, the conservative direction for a customer who sells USDT. */
export function priceOnBasis(t: Pick<NormalizedTick, "bid" | "ask" | "last">, basis: PriceBasis): string | null {
  switch (basis) {
    case "bid":
      return t.bid;
    case "ask":
      return t.ask;
    case "last":
      return t.last;
    case "mid":
      return t.bid && t.ask ? new D(t.bid).plus(t.ask).div(2).toDecimalPlaces(2, D.ROUND_DOWN).toFixed() : null;
  }
}

export class Aggregator extends EventEmitter {
  private cfg: AggregatorConfig;
  private readonly adapters = new Map<SourceId, MarketAdapter>();
  private readonly onTick = (t: NormalizedTick) => this.emit("tick", t);

  constructor(
    adapters: MarketAdapter[],
    config: Partial<AggregatorConfig> = {},
    private readonly clock: Clock = systemClock,
  ) {
    super();
    this.cfg = { ...defaultAggregatorConfig, ...config };
    for (const a of adapters) {
      this.adapters.set(a.source, a);
      a.on("tick", this.onTick);
    }
  }

  config(): AggregatorConfig {
    return this.cfg;
  }

  /** Runtime changes (admin dashboard later). Validated, so a bad value cannot silently disable safety checks. */
  setConfig(patch: Partial<AggregatorConfig>): void {
    const next = { ...this.cfg, ...patch };
    if (!(next.staleMs > 0)) throw new Error("staleMs must be positive");
    if (!/^\d+(\.\d+)?$/.test(next.sanityBandPct)) throw new Error("sanityBandPct must be a decimal string");
    if (new D(next.priceBounds.min).gte(next.priceBounds.max)) throw new Error("priceBounds.min must be below max");
    if (next.priority.length === 0) throw new Error("priority must not be empty");
    this.cfg = next;
    this.emit("config", next);
  }

  async start(): Promise<void> {
    await Promise.all([...this.adapters.values()].map((a) => a.start()));
  }

  async stop(): Promise<void> {
    for (const a of this.adapters.values()) a.off("tick", this.onTick);
    await Promise.all([...this.adapters.values()].map((a) => a.stop()));
  }

  snapshot(): RateSnapshot {
    const now = this.clock.now();
    const cfg = this.cfg;
    const views = new Map<SourceId, SourceView>();
    for (const [id, a] of this.adapters) views.set(id, this.view(a, now));

    const order = cfg.mode.type === "manual" ? [cfg.mode.source] : cfg.priority;
    const candidates = order.map((id) => views.get(id)).filter((v): v is SourceView => !!v);

    const base: Omit<RateSnapshot, "status" | "unavailableReason" | "degradedReason" | "rate" | "source" | "transport" | "updatedAt" | "ageMs"> = {
      pair: "USDT/IDR",
      basis: cfg.basis,
      staleMs: cfg.staleMs,
      generatedAt: now,
      mode: cfg.mode,
      priority: cfg.priority,
      discrepancy: null,
      sources: [...views.values()],
    };

    // Discrepancy check is informational unless discrepancyAction is "block". Only meaningful in auto mode.
    const valid = cfg.priority.map((id) => views.get(id)).filter((v): v is SourceView => !!v && v.valid);
    if (cfg.mode.type === "auto" && valid.length >= 2) {
      const [a, b] = valid as [SourceView, SourceView];
      const pa = new D(a.basisPrice!);
      const pb = new D(b.basisPrice!);
      const pct = pa.minus(pb).abs().div(D.min(pa, pb)).mul(100);
      base.discrepancy = { pct: pct.toDecimalPlaces(4).toFixed(), exceedsBand: pct.gt(cfg.sanityBandPct), between: [a.source, b.source] };
    }

    const unavailable = (reason: UnavailableReason): RateSnapshot => ({
      ...base,
      status: "unavailable",
      unavailableReason: reason,
      degradedReason: null,
      rate: null,
      source: null,
      transport: null,
      updatedAt: null,
      ageMs: null,
    });

    if (candidates.length === 0) return unavailable("NO_SOURCES");
    if (base.discrepancy?.exceedsBand && cfg.discrepancyAction === "block") return unavailable("DISCREPANCY");

    const chosen = candidates.find((v) => v.valid);
    if (!chosen) return unavailable("NO_FRESH_DATA");

    const tick = this.adapters.get(chosen.source)!.latest()!;
    const isPrimary = chosen.source === order[0];
    const degradedReason: DegradedReason | null = !isPrimary ? "BACKUP_SOURCE" : chosen.transport === "rest" ? "REST_FALLBACK" : null;
    return {
      ...base,
      status: degradedReason ? "degraded" : "ok",
      unavailableReason: null,
      degradedReason,
      rate: chosen.basisPrice,
      source: chosen.source,
      transport: tick.transport,
      updatedAt: tick.ts,
      ageMs: chosen.ageMs,
    };
  }

  private view(a: MarketAdapter, now: number): SourceView {
    const st = a.status();
    const tick = a.latest();
    const ageMs = tick ? Math.max(0, now - tick.ts) : null;
    const fresh = ageMs !== null && ageMs <= this.cfg.staleMs;
    const basisPrice = tick ? priceOnBasis(tick, this.cfg.basis) : null;

    let invalidReason: string | null = null;
    if (!tick) invalidReason = "no data yet";
    else if (!fresh) invalidReason = "stale";
    else if (!basisPrice) invalidReason = `no ${this.cfg.basis} price`;
    else {
      const p = new D(basisPrice);
      if (p.lt(this.cfg.priceBounds.min) || p.gt(this.cfg.priceBounds.max)) invalidReason = "outside plausible price bounds";
    }
    if (st.marketVerified === false) invalidReason = "market not available on exchange";

    return {
      source: a.source,
      state: st.state,
      transport: tick?.transport ?? null,
      bid: tick?.bid ?? null,
      ask: tick?.ask ?? null,
      last: tick?.last ?? null,
      basisPrice,
      ageMs,
      fresh,
      valid: invalidReason === null,
      invalidReason,
      lastError: st.lastError,
      lastErrorAt: st.lastErrorAt,
      reconnectAttempts: st.reconnectAttempts,
      restPollingActive: st.restPollingActive,
      marketVerified: st.marketVerified,
      rateLimitedUntil: st.rateLimitedUntil,
    };
  }
}
