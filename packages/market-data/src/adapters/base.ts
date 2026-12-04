import { EventEmitter } from "node:events";
import WebSocket from "ws";
import { Backoff, type BackoffOptions } from "../backoff.js";
import { D } from "../decimal.js";
import {
  RateLimitError,
  silentLogger,
  systemClock,
  type AdapterStatus,
  type BookUpdate,
  type Clock,
  type ConnectionState,
  type Logger,
  type MarketAdapter,
  type MarketCheck,
  type NormalizedTick,
  type SourceId,
  type Transport,
} from "../types.js";

export interface AdapterOptions {
  clock?: Clock;
  logger?: Logger;
  /** Reconnect backoff. Default 1s base, 60s cap. */
  backoff?: BackoffOptions;
  /** Application/protocol ping interval while connected. */
  pingIntervalMs?: number;
  /** Reconnect if nothing at all (data or pong) arrives for this long. */
  silenceMs?: number;
  /** REST polling interval while the WebSocket is down (brief suggests 5-10 s). */
  restPollMs?: number;
  /** Start REST fallback if the WebSocket has not delivered a tick this long after a connect attempt begins. */
  wsGraceMs?: number;
  /** While the WebSocket is connected but quiet, refresh once over REST after this long. Reported with transport "rest". */
  quietRefreshMs?: number;
  /** Disable REST fallback entirely. */
  restFallback?: boolean;
  /** WebSocket handshake timeout. */
  handshakeTimeoutMs?: number;
}

type Defaults = Required<Omit<AdapterOptions, "backoff">> & { backoff: BackoffOptions };

/**
 * Shared connection logic: connect, subscribe, heartbeat, silence watchdog, reconnect with exponential backoff,
 * REST fallback while the socket is down, rate-limit pauses and status reporting.
 * Subclasses only know how to speak one exchange's protocol.
 */
export abstract class BaseAdapter extends EventEmitter implements MarketAdapter {
  abstract readonly source: SourceId;

  protected abstract wsUrl(): string;
  /** Send auth + subscriptions. */
  protected abstract onOpen(ws: WebSocket): void;
  /** Parse one inbound message and call `this.push(...)` for price data. */
  protected abstract onMessage(raw: string, ws: WebSocket): void;
  /** Application-level ping frame, or null to use WebSocket protocol pings. */
  protected abstract pingFrame(): string | null;
  protected abstract restPoll(): Promise<BookUpdate>;
  protected abstract checkMarket(): Promise<MarketCheck>;
  /** Exchange-imposed connection lifetime. We reconnect proactively before it (Tokocrypto: 24 h). */
  protected maxConnectionAgeMs: number | null = null;

  protected readonly o: Defaults;
  protected readonly clock: Clock;
  protected readonly log: Logger;

  private ws: WebSocket | null = null;
  private running = false;
  private state: ConnectionState = "idle";
  private backoff: Backoff;
  private book: { bid: string | null; ask: string | null; last: string | null } = { bid: null, ask: null, last: null };
  private lastTick: NormalizedTick | null = null;
  private lastTickAt: number | null = null;
  private lastMessageAt: number | null = null;
  private lastError: string | null = null;
  private lastErrorAt: number | null = null;
  private connectedSince: number | null = null;
  private marketVerified: boolean | null = null;
  private rateLimitedUntil: number | null = null;
  private lastWsTickAt: number | null = null;

  private reconnectTimer: NodeJS.Timeout | null = null;
  private graceTimer: NodeJS.Timeout | null = null;
  private pingTimer: NodeJS.Timeout | null = null;
  private watchdogTimer: NodeJS.Timeout | null = null;
  private ageTimer: NodeJS.Timeout | null = null;
  private restTimer: NodeJS.Timeout | null = null;
  private quietTimer: NodeJS.Timeout | null = null;
  private restInFlight = false;

  constructor(options: AdapterOptions = {}) {
    super();
    this.clock = options.clock ?? systemClock;
    this.log = options.logger ?? silentLogger;
    this.o = {
      clock: this.clock,
      logger: this.log,
      backoff: options.backoff ?? { baseMs: 1000, maxMs: 60_000, jitter: 0.3 },
      pingIntervalMs: options.pingIntervalMs ?? 15_000,
      silenceMs: options.silenceMs ?? 45_000,
      restPollMs: options.restPollMs ?? 7_000,
      wsGraceMs: options.wsGraceMs ?? 4_000,
      quietRefreshMs: options.quietRefreshMs ?? 15_000,
      restFallback: options.restFallback ?? true,
      handshakeTimeoutMs: options.handshakeTimeoutMs ?? 10_000,
    };
    this.backoff = new Backoff(this.o.backoff);
  }

  // ---- lifecycle -------------------------------------------------------------------------------------------

  async start(): Promise<void> {
    if (this.running) return;
    this.running = true;
    this.state = "connecting";

    let check: MarketCheck;
    try {
      check = await this.checkMarket();
    } catch (e) {
      check = { kind: "unknown", reason: errMsg(e) };
    }
    if (!this.running) return;

    if (check.kind === "missing" || check.kind === "maintenance") {
      this.marketVerified = false;
      this.fail(`USDT/IDR market check failed: ${check.kind}`);
      this.state = "error";
      this.running = false;
      this.log.error("market refused, adapter not started", { source: this.source, check: check.kind });
      return;
    }
    this.marketVerified = check.kind === "ok" ? true : null;
    if (check.kind === "unknown") this.log.warn("could not verify market, continuing", { source: this.source, reason: check.reason });

    this.connect();
  }

  async stop(): Promise<void> {
    this.running = false;
    this.state = "stopped";
    this.clearAllTimers();
    const ws = this.ws;
    this.ws = null;
    if (ws) {
      ws.removeAllListeners();
      ws.on("error", () => {});
      try {
        ws.terminate();
      } catch {
        /* already closed */
      }
    }
  }

  status(): AdapterStatus {
    return {
      source: this.source,
      state: this.state,
      transport: this.lastTick?.transport ?? null,
      lastTickAt: this.lastTickAt,
      lastMessageAt: this.lastMessageAt,
      lastError: this.lastError,
      lastErrorAt: this.lastErrorAt,
      reconnectAttempts: this.backoff.attempts,
      connectedSince: this.connectedSince,
      marketVerified: this.marketVerified,
      restPollingActive: this.restTimer !== null,
      rateLimitedUntil: this.rateLimitedUntil,
    };
  }

  latest(): NormalizedTick | null {
    return this.lastTick;
  }

  // ---- connection ------------------------------------------------------------------------------------------

  private connect(): void {
    if (!this.running) return;
    this.state = this.backoff.attempts > 0 ? "reconnecting" : "connecting";
    const url = this.wsUrl();
    this.log.info("ws connecting", { source: this.source, url });
    const ws = new WebSocket(url, { handshakeTimeout: this.o.handshakeTimeoutMs, perMessageDeflate: false });
    this.ws = ws;

    // If the socket does not deliver data soon, serve prices over REST meanwhile.
    this.armGraceTimer();

    ws.on("open", () => {
      if (this.ws !== ws) return;
      this.state = "connected";
      this.connectedSince = this.clock.now();
      this.lastMessageAt = this.clock.now();
      this.log.info("ws open", { source: this.source });
      try {
        this.onOpen(ws);
      } catch (e) {
        this.fail(`onOpen failed: ${errMsg(e)}`);
        ws.terminate();
        return;
      }
      this.startHeartbeat(ws);
      this.armQuietTimer();
    });

    ws.on("message", (data) => {
      if (this.ws !== ws) return;
      this.lastMessageAt = this.clock.now();
      try {
        this.onMessage(data.toString(), ws);
      } catch (e) {
        this.fail(`message handling failed: ${errMsg(e)}`);
      }
    });

    ws.on("pong", () => {
      if (this.ws === ws) this.lastMessageAt = this.clock.now();
    });

    ws.on("error", (e) => {
      if (this.ws !== ws) return;
      this.fail(`ws error: ${errMsg(e)}`);
    });

    ws.on("close", (code) => {
      if (this.ws !== ws) return;
      this.ws = null;
      this.connectedSince = null;
      this.stopHeartbeat();
      this.log.warn("ws closed", { source: this.source, code });
      this.scheduleReconnect();
    });
  }

  private scheduleReconnect(): void {
    if (!this.running) return;
    this.state = "reconnecting";
    const delay = this.backoff.next();
    this.log.info("ws reconnect scheduled", { source: this.source, delayMs: delay, attempt: this.backoff.attempts });
    this.startRestFallback();
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  private startHeartbeat(ws: WebSocket): void {
    this.stopHeartbeat();
    const frame = this.pingFrame();
    this.pingTimer = setInterval(() => {
      if (ws.readyState !== WebSocket.OPEN) return;
      if (frame !== null) ws.send(frame);
      else ws.ping();
    }, this.o.pingIntervalMs);
    this.watchdogTimer = setInterval(() => {
      const last = this.lastMessageAt ?? 0;
      if (this.clock.now() - last > this.o.silenceMs) {
        this.fail(`no messages for ${this.o.silenceMs} ms, reconnecting`);
        ws.terminate();
      }
    }, Math.max(250, Math.floor(this.o.silenceMs / 4)));
    if (this.maxConnectionAgeMs) {
      this.ageTimer = setTimeout(() => {
        this.log.info("max connection age reached, reconnecting", { source: this.source });
        ws.terminate();
      }, this.maxConnectionAgeMs);
    }
  }

  private stopHeartbeat(): void {
    for (const t of [this.pingTimer, this.watchdogTimer]) if (t) clearInterval(t);
    for (const t of [this.ageTimer, this.quietTimer]) if (t) clearTimeout(t);
    this.pingTimer = this.watchdogTimer = this.ageTimer = this.quietTimer = null;
  }

  // ---- REST fallback ---------------------------------------------------------------------------------------

  private armGraceTimer(): void {
    if (!this.o.restFallback) return;
    if (this.graceTimer) clearTimeout(this.graceTimer);
    this.graceTimer = setTimeout(() => {
      this.graceTimer = null;
      if (this.running && this.lastWsTickAt === null) this.startRestFallback();
    }, this.o.wsGraceMs);
  }

  private startRestFallback(): void {
    if (!this.o.restFallback || !this.running || this.restTimer) return;
    this.log.warn("starting REST fallback polling", { source: this.source });
    if (this.state !== "connected") this.state = "rest-fallback";
    const tick = () => void this.pollRest("fallback");
    this.restTimer = setInterval(tick, this.o.restPollMs);
    tick();
  }

  private stopRestFallback(): void {
    if (this.restTimer) {
      clearInterval(this.restTimer);
      this.restTimer = null;
      this.log.info("REST fallback stopped, websocket is delivering", { source: this.source });
    }
  }

  private armQuietTimer(): void {
    if (!this.o.restFallback) return; // restFallback:false disables every REST use, including quiet refresh
    if (this.quietTimer) clearTimeout(this.quietTimer);
    this.quietTimer = setTimeout(() => {
      this.quietTimer = null;
      if (this.ws && this.state === "connected" && this.running) {
        // WebSocket is up but quiet: confirm the book over REST, labelled as REST.
        void this.pollRest("quiet").finally(() => this.armQuietTimer());
      }
    }, this.o.quietRefreshMs);
  }

  private async pollRest(reason: "fallback" | "quiet"): Promise<void> {
    if (this.restInFlight || !this.running) return;
    if (this.rateLimitedUntil && this.clock.now() < this.rateLimitedUntil) return;
    this.restInFlight = true;
    try {
      const update = await this.restPoll();
      this.rateLimitedUntil = null;
      this.push(update, "rest");
    } catch (e) {
      if (e instanceof RateLimitError) {
        this.rateLimitedUntil = this.clock.now() + e.retryAfterMs;
        this.fail(`${e.banned ? "IP banned" : "rate limited"} by exchange, pausing REST for ${e.retryAfterMs} ms`);
      } else {
        this.fail(`REST ${reason} failed: ${errMsg(e)}`);
      }
    } finally {
      this.restInFlight = false;
    }
  }

  // ---- ticks -----------------------------------------------------------------------------------------------

  /** Merge an update into the book, validate it and emit a tick. Returns false when the update was rejected. */
  protected push(update: BookUpdate, transport: Transport): boolean {
    const next = {
      bid: update.bid !== undefined ? update.bid : this.book.bid,
      ask: update.ask !== undefined ? update.ask : this.book.ask,
      last: update.last !== undefined ? update.last : this.book.last,
    };
    if (next.bid === null && next.ask === null && next.last === null) return false;
    if (next.bid && next.ask && new D(next.ask).lt(next.bid)) {
      this.fail(`crossed book rejected (bid ${next.bid} > ask ${next.ask})`);
      return false;
    }
    this.book = next;
    const now = this.clock.now();
    const tick: NormalizedTick = { source: this.source, pair: "USDT/IDR", ...next, ts: now, transport };
    this.lastTick = tick;
    this.lastTickAt = now;

    if (transport === "ws") {
      this.lastWsTickAt = now;
      this.backoff.reset();
      this.stopRestFallback();
      if (this.graceTimer) {
        clearTimeout(this.graceTimer);
        this.graceTimer = null;
      }
      if (this.state !== "connected" && this.ws) this.state = "connected";
      this.armQuietTimer();
    }
    this.emit("tick", tick);
    return true;
  }

  protected fail(message: string): void {
    this.lastError = message;
    this.lastErrorAt = this.clock.now();
    this.log.warn(message, { source: this.source });
  }

  private clearAllTimers(): void {
    this.stopHeartbeat();
    for (const t of [this.reconnectTimer, this.graceTimer]) if (t) clearTimeout(t);
    if (this.restTimer) clearInterval(this.restTimer);
    this.reconnectTimer = this.graceTimer = null;
    this.restTimer = null;
  }
}

export function errMsg(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/** Parse Retry-After (seconds or HTTP date) into ms; fallback when missing. */
export function retryAfterMs(header: string | null, fallbackMs: number): number {
  if (!header) return fallbackMs;
  const secs = Number(header);
  if (Number.isFinite(secs) && secs >= 0) return Math.round(secs * 1000);
  const date = Date.parse(header);
  return Number.isNaN(date) ? fallbackMs : Math.max(0, date - Date.now());
}
