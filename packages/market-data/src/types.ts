export type SourceId = "indodax" | "tokocrypto";
export type Transport = "ws" | "rest";
export type PriceBasis = "bid" | "ask" | "last" | "mid";

/** Prices are decimal strings. Never floats. */
export interface NormalizedTick {
  source: SourceId;
  pair: "USDT/IDR";
  bid: string | null;
  ask: string | null;
  last: string | null;
  /** Epoch ms when LocaX received and accepted this tick (our clock, not the exchange's). */
  ts: number;
  transport: Transport;
}

export type ConnectionState = "idle" | "connecting" | "connected" | "reconnecting" | "rest-fallback" | "error" | "stopped";

export interface AdapterStatus {
  source: SourceId;
  state: ConnectionState;
  /** Transport of the most recent accepted tick. */
  transport: Transport | null;
  lastTickAt: number | null;
  lastMessageAt: number | null;
  lastError: string | null;
  lastErrorAt: number | null;
  reconnectAttempts: number;
  connectedSince: number | null;
  /** true: market confirmed in exchange metadata; false: refused; null: could not be checked. */
  marketVerified: boolean | null;
  restPollingActive: boolean;
  /** Set while the exchange asked us to back off (HTTP 429/418). */
  rateLimitedUntil: number | null;
}

export interface MarketAdapter {
  readonly source: SourceId;
  start(): Promise<void>;
  stop(): Promise<void>;
  status(): AdapterStatus;
  latest(): NormalizedTick | null;
  on(event: "tick", listener: (t: NormalizedTick) => void): this;
  off(event: "tick", listener: (t: NormalizedTick) => void): this;
}

export interface Logger {
  info(msg: string, meta?: Record<string, unknown>): void;
  warn(msg: string, meta?: Record<string, unknown>): void;
  error(msg: string, meta?: Record<string, unknown>): void;
}

export const silentLogger: Logger = { info() {}, warn() {}, error() {} };

export interface Clock {
  now(): number;
}
export const systemClock: Clock = { now: () => Date.now() };

/** Update from an exchange. `undefined` means "not provided, keep previous". */
export interface BookUpdate {
  bid?: string | null;
  ask?: string | null;
  last?: string | null;
}

export type MarketCheck = { kind: "ok" } | { kind: "missing" } | { kind: "maintenance" } | { kind: "unknown"; reason: string };

/** Thrown by REST helpers when the exchange asks us to slow down (HTTP 429) or bans the IP (418). */
export class RateLimitError extends Error {
  constructor(
    message: string,
    readonly retryAfterMs: number,
    readonly banned: boolean,
  ) {
    super(message);
    this.name = "RateLimitError";
  }
}
