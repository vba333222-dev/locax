import type WebSocket from "ws";
import { bestAsk, bestBid } from "../decimal.js";
import { RateLimitError, type BookUpdate, type MarketCheck } from "../types.js";
import { BaseAdapter, retryAfterMs, type AdapterOptions } from "./base.js";

/**
 * Tokocrypto public market data (symbol type 1, Binance-style).
 * Source: https://www.tokocrypto.com/apidocs/ and GET /open/v1/common/symbols (USDT_IDR, type 1, spot enabled).
 *
 * For type 1 the underscore is removed: REST symbol "USDTIDR", stream "usdtidr@depth5".
 * Subscribe: {"method":"SUBSCRIBE","params":["usdtidr@depth5"],"id":1}. No book-ticker stream is documented,
 * so best bid/ask is the top of the partial depth. The server pings every 3 min (the ws library answers pongs),
 * and a connection lives at most 24 h, so we reconnect proactively before that.
 */
export interface TokocryptoOptions extends AdapterOptions {
  wsUrl?: string;
  /** REST host for /api/v3/depth. */
  restBase?: string;
  /** Host for /open/v1/common/symbols. Defaults to restBase's counterpart www.tokocrypto.com. */
  metaBase?: string;
  /** Exchange symbol with underscore, as listed in the symbols endpoint. */
  symbol?: string;
  depthLevels?: 5 | 10 | 20;
  fetch?: typeof fetch;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Pure parser for a depth payload (raw, wrapped in {data}, or a combined-stream {stream,data}). */
export function parseTokocryptoDepth(json: unknown): BookUpdate | null {
  let node: unknown = json;
  for (let i = 0; i < 3 && isObj(node) && !("bids" in node) && !("asks" in node); i++) node = isObj(node) ? node.data : null;
  if (!isObj(node)) return null;
  const bids = Array.isArray(node.bids) ? node.bids : null;
  const asks = Array.isArray(node.asks) ? node.asks : null;
  if (!bids && !asks) return null;
  const level = (l: unknown) => (Array.isArray(l) ? l[0] : undefined);
  const bid = bids ? bestBid(bids, level) : undefined;
  const ask = asks ? bestAsk(asks, level) : undefined;
  if ((bid ?? null) === null && (ask ?? null) === null) return null;
  return { bid, ask };
}

export function parseTokocryptoSymbols(json: unknown, symbol: string): MarketCheck {
  const list = findSymbolList(json);
  if (!list) return { kind: "unknown", reason: "unexpected symbols payload" };
  const entry = list.find((s) => s.symbol === symbol);
  if (!entry) return { kind: "missing" };
  const enabled = entry.spotTradingEnable === 1 || entry.spotTradingEnable === true;
  return enabled ? { kind: "ok" } : { kind: "maintenance" };
}

function findSymbolList(node: unknown, depth = 0): Array<Record<string, unknown>> | null {
  if (depth > 4) return null;
  if (Array.isArray(node)) return node.length > 0 && node.every((n) => isObj(n) && typeof n.symbol === "string") ? (node as Array<Record<string, unknown>>) : null;
  if (!isObj(node)) return null;
  for (const v of Object.values(node)) {
    const found = findSymbolList(v, depth + 1);
    if (found) return found;
  }
  return null;
}

export class TokocryptoAdapter extends BaseAdapter {
  readonly source = "tokocrypto" as const;
  private readonly opts: Required<Pick<TokocryptoOptions, "wsUrl" | "restBase" | "metaBase" | "symbol" | "depthLevels">>;
  private readonly fetchImpl: typeof fetch;
  protected override maxConnectionAgeMs = DAY_MS - 60 * 60 * 1000; // 23 h, before the documented 24 h limit

  constructor(options: TokocryptoOptions = {}) {
    super(options);
    this.opts = {
      wsUrl: options.wsUrl ?? "wss://stream-cloud.tokocrypto.site/stream",
      restBase: (options.restBase ?? "https://www.tokocrypto.site").replace(/\/$/, ""),
      metaBase: (options.metaBase ?? "https://www.tokocrypto.com").replace(/\/$/, ""),
      symbol: options.symbol ?? "USDT_IDR",
      depthLevels: options.depthLevels ?? 5,
    };
    this.fetchImpl = options.fetch ?? fetch;
  }

  private get compact(): string {
    return this.opts.symbol.replace("_", "");
  }

  private get stream(): string {
    return `${this.compact.toLowerCase()}@depth${this.opts.depthLevels}`;
  }

  protected wsUrl(): string {
    return this.opts.wsUrl;
  }

  protected onOpen(ws: WebSocket): void {
    ws.send(JSON.stringify({ method: "SUBSCRIBE", params: [this.stream], id: 1 }));
  }

  protected pingFrame(): string | null {
    return null; // protocol-level ping/pong
  }

  protected onMessage(raw: string): void {
    let msg: unknown;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    const update = parseTokocryptoDepth(msg);
    if (update) this.push(update, "ws");
  }

  protected async restPoll(): Promise<BookUpdate> {
    const res = await this.fetchImpl(`${this.opts.restBase}/api/v3/depth?symbol=${this.compact}&limit=${this.opts.depthLevels}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 429) throw new RateLimitError("Tokocrypto 429", retryAfterMs(res.headers.get("retry-after"), 30_000), false);
    if (res.status === 418) throw new RateLimitError("Tokocrypto 418 (IP banned)", retryAfterMs(res.headers.get("retry-after"), 120_000), true);
    if (!res.ok) throw new Error(`depth HTTP ${res.status}`);
    const update = parseTokocryptoDepth(await res.json());
    if (!update) throw new Error("depth payload had no usable prices");
    return update;
  }

  protected async checkMarket(): Promise<MarketCheck> {
    const res = await this.fetchImpl(`${this.opts.metaBase}/open/v1/common/symbols`, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) return { kind: "unknown", reason: `symbols HTTP ${res.status}` };
    return parseTokocryptoSymbols(await res.json(), this.opts.symbol);
  }
}

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
