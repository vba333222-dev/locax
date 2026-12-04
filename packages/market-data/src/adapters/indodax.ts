import type WebSocket from "ws";
import { bestAsk, bestBid, toPrice } from "../decimal.js";
import { RateLimitError, type BookUpdate, type MarketCheck } from "../types.js";
import { BaseAdapter, retryAfterMs, type AdapterOptions } from "./base.js";

/**
 * Indodax public market data.
 * Source: https://github.com/btcid/indodax-official-api-docs (Marketdata-websocket.md, Public-RestAPI.md).
 *
 * WebSocket: wss://ws3.indodax.com/ws/ . First message authenticates with the static public token published in the docs
 * (not a private credential), then channels are subscribed with {"method":1,"params":{"channel":...}}.
 * Ping is {"method":7,"id":n}. Order book arrives as result.data.data = {pair, ask[], bid[]}.
 */
export interface IndodaxOptions extends AdapterOptions {
  wsUrl?: string;
  restBase?: string;
  /** Static public token from the Indodax docs. Supplied by config so a doc change needs no code change. */
  token: string;
  /** Pair id as used by the exchange, lower-case concatenated. */
  pairId?: string;
  fetch?: typeof fetch;
}

const AUTH_ID = 1;
const SUB_ID_BASE = 10;

export type IndodaxMessage =
  | { kind: "orderbook"; bid: string | null; ask: string | null; pair: string | null; offset: number | null }
  | { kind: "tick"; last: string | null }
  | { kind: "response"; id: number; ok: boolean; result: unknown }
  | { kind: "other" };

/** Pure parser. Shapes taken from the official examples. */
export function parseIndodaxMessage(raw: string): IndodaxMessage {
  let msg: unknown;
  try {
    msg = JSON.parse(raw);
  } catch {
    return { kind: "other" };
  }
  if (!isObj(msg)) return { kind: "other" };

  const result = msg.result;
  if (isObj(result) && typeof result.channel === "string") {
    const channel = result.channel;
    const envelope = isObj(result.data) ? result.data : null;
    const payload = envelope?.data;
    const offset = typeof envelope?.offset === "number" ? envelope.offset : null;

    if (channel.startsWith("market:order-book-") && isObj(payload)) {
      const asks = Array.isArray(payload.ask) ? payload.ask : [];
      const bids = Array.isArray(payload.bid) ? payload.bid : [];
      return {
        kind: "orderbook",
        bid: bestBid(bids, (l) => (isObj(l) ? l.price : undefined)),
        ask: bestAsk(asks, (l) => (isObj(l) ? l.price : undefined)),
        pair: typeof payload.pair === "string" ? payload.pair : null,
        offset,
      };
    }
    if (channel.startsWith("chart:tick-") && Array.isArray(payload) && payload.length > 0) {
      // Docs example row: [timestamp, id, price, volume]. The price is the third element.
      const row = payload[payload.length - 1];
      return { kind: "tick", last: Array.isArray(row) ? toPrice(row[2]) : null };
    }
    return { kind: "other" };
  }

  if (typeof msg.id === "number") {
    const hasError = isObj(msg.error);
    return { kind: "response", id: msg.id, ok: !hasError, result: msg.result ?? null };
  }
  return { kind: "other" };
}

/** REST ticker. In Indodax naming, `buy` is the best bid and `sell` is the best ask. */
export function parseIndodaxTicker(json: unknown): BookUpdate | null {
  if (!isObj(json) || !isObj(json.ticker)) return null;
  const t = json.ticker;
  const bid = toPrice(t.buy);
  const ask = toPrice(t.sell);
  const last = toPrice(t.last);
  if (!bid && !ask && !last) return null;
  return { bid, ask, last };
}

export function parseIndodaxPairs(json: unknown, pairId: string): MarketCheck {
  if (!Array.isArray(json)) return { kind: "unknown", reason: "unexpected /api/pairs shape" };
  const entry = json.find((p) => isObj(p) && (p.id === pairId || p.ticker_id === pairId));
  if (!entry || !isObj(entry)) return { kind: "missing" };
  const maintenance = entry.is_maintenance === 1 || entry.is_maintenance === true || entry.is_maintenance === "1";
  return maintenance ? { kind: "maintenance" } : { kind: "ok" };
}

export class IndodaxAdapter extends BaseAdapter {
  readonly source = "indodax" as const;
  private readonly opts: Required<Pick<IndodaxOptions, "wsUrl" | "restBase" | "pairId" | "token">>;
  private readonly fetchImpl: typeof fetch;
  private nextId = SUB_ID_BASE;
  private authed = false;

  constructor(options: IndodaxOptions) {
    super(options);
    this.opts = {
      wsUrl: options.wsUrl ?? "wss://ws3.indodax.com/ws/",
      restBase: (options.restBase ?? "https://indodax.com").replace(/\/$/, ""),
      pairId: options.pairId ?? "usdtidr",
      token: options.token,
    };
    this.fetchImpl = options.fetch ?? fetch;
  }

  protected wsUrl(): string {
    return this.opts.wsUrl;
  }

  protected onOpen(ws: WebSocket): void {
    this.authed = false;
    ws.send(JSON.stringify({ params: { token: this.opts.token }, id: AUTH_ID }));
  }

  protected pingFrame(): string | null {
    // Docs: {"method":7,"id":n}. The id is arbitrary, the server echoes it.
    return JSON.stringify({ method: 7, id: this.nextId++ });
  }

  protected onMessage(raw: string, ws: WebSocket): void {
    const m = parseIndodaxMessage(raw);
    switch (m.kind) {
      case "response":
        if (m.id === AUTH_ID) {
          if (!m.ok) {
            this.fail("authentication rejected");
            ws.terminate();
            return;
          }
          this.authed = true;
          this.subscribe(ws, `market:order-book-${this.opts.pairId}`);
          this.subscribe(ws, `chart:tick-${this.opts.pairId}`);
        }
        return;
      case "orderbook":
        // An update missing a side keeps the previous value for that side.
        this.push({ bid: m.bid ?? undefined, ask: m.ask ?? undefined }, "ws");
        return;
      case "tick":
        if (m.last) this.push({ last: m.last }, "ws");
        return;
      default:
        return;
    }
  }

  private subscribe(ws: WebSocket, channel: string): void {
    ws.send(JSON.stringify({ method: 1, params: { channel }, id: this.nextId++ }));
  }

  protected async restPoll(): Promise<BookUpdate> {
    const res = await this.fetchImpl(`${this.opts.restBase}/api/ticker/${this.opts.pairId}`, { signal: AbortSignal.timeout(8000) });
    if (res.status === 429) throw new RateLimitError("Indodax 429", retryAfterMs(res.headers.get("retry-after"), 30_000), false);
    if (!res.ok) throw new Error(`ticker HTTP ${res.status}`);
    const update = parseIndodaxTicker(await res.json());
    if (!update) throw new Error("ticker payload had no usable prices");
    return update;
  }

  protected async checkMarket(): Promise<MarketCheck> {
    const res = await this.fetchImpl(`${this.opts.restBase}/api/pairs`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return { kind: "unknown", reason: `pairs HTTP ${res.status}` };
    return parseIndodaxPairs(await res.json(), this.opts.pairId);
  }

  /** Exposed for status/debug only. */
  get authenticated(): boolean {
    return this.authed;
  }
}

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
