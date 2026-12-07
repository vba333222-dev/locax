import { z } from "zod";
import { defaultAggregatorConfig, type AggregatorConfig, type SourceId } from "@locax/market-data";

const source = z.enum(["indodax", "tokocrypto"]);
const int = (def: number, min: number, max: number) => z.coerce.number().int().min(min).max(max).default(def);
const decimal = (def: string) => z.string().regex(/^\d+(\.\d+)?$/, "must be a plain decimal").default(def);

const schema = z.object({
  HOST: z.string().default("127.0.0.1"),
  PORT: int(4100, 1, 65535),
  /** Bearer token for /v1/status. Without it, /v1/status is disabled (404). */
  MARKET_WORKER_TOKEN: z.string().min(16, "use at least 16 characters").optional(),

  RATE_SOURCE_PRIORITY: z.string().default("indodax,tokocrypto"),
  /** "auto" or "manual:<source>" */
  RATE_SOURCE_MODE: z.string().default("auto"),
  RATE_BASIS: z.enum(["bid", "ask", "last", "mid"]).default("bid"),
  RATE_STALE_MS: int(30_000, 1000, 600_000),
  RATE_SANITY_BAND_PCT: decimal("2"),
  RATE_DISCREPANCY_ACTION: z.enum(["warn", "block"]).default("warn"),
  RATE_PRICE_MIN: decimal("5000"),
  RATE_PRICE_MAX: decimal("50000"),

  REST_POLL_MS: int(7000, 1000, 120_000),
  REST_FALLBACK: z.enum(["true", "false"]).default("true"),
  SSE_PUSH_MS: int(5000, 500, 60_000),
  /** How often the admin-managed rate settings are re-read from the database. */
  CONFIG_SYNC_MS: int(10_000, 1000, 600_000),

  /** Comma-separated public JSON-RPC endpoints, tried in order. No key needed. */
  TRON_RPC_URLS: z.string().default("https://tron-rpc.publicnode.com/jsonrpc"),
  BSC_RPC_URLS: z.string().default("https://bsc-rpc.publicnode.com"),
  DEPOSIT_WATCH_MS: int(30_000, 5000, 3_600_000),
  DEPOSIT_WATCH_LOOKBACK_H: int(24, 1, 168),

  /** Public token printed in the Indodax docs. Config, not code, so a doc change needs no release. */
  INDODAX_WS_TOKEN: z.string().min(1, "set INDODAX_WS_TOKEN from the Indodax docs"),
  INDODAX_WS_URL: z.string().url().optional(),
  INDODAX_REST_BASE: z.string().url().optional(),
  TOKOCRYPTO_WS_URL: z.string().url().optional(),
  TOKOCRYPTO_REST_BASE: z.string().url().optional(),
  TOKOCRYPTO_META_BASE: z.string().url().optional(),
});

export interface WorkerConfig {
  host: string;
  port: number;
  statusToken: string | undefined;
  ssePushMs: number;
  configSyncMs: number;
  restPollMs: number;
  restFallback: boolean;
  aggregator: AggregatorConfig;
  depositWatch: { tronUrls: string[]; bscUrls: string[]; intervalMs: number; lookbackMs: number };
  indodax: { token: string; wsUrl?: string; restBase?: string };
  tokocrypto: { wsUrl?: string; restBase?: string; metaBase?: string };
}

export function loadConfig(env: Record<string, string | undefined> = process.env): WorkerConfig {
  const r = schema.safeParse(env);
  if (!r.success) {
    const lines = r.error.issues.map((i) => `  ${i.path.join(".")}: ${i.message}`);
    throw new Error(`Invalid market-worker configuration:\n${lines.join("\n")}`);
  }
  const e = r.data;

  const priority = e.RATE_SOURCE_PRIORITY.split(",").map((s) => s.trim()).filter(Boolean);
  const bad = priority.filter((s) => !source.safeParse(s).success);
  if (priority.length === 0 || bad.length) throw new Error(`Invalid RATE_SOURCE_PRIORITY: unknown source(s) ${bad.join(", ") || "(empty)"}`);

  const urls = (name: string, v: string) => {
    const list = v.split(",").map((s) => s.trim()).filter(Boolean);
    if (!list.length || list.some((u) => !z.string().url().safeParse(u).success)) throw new Error(`Invalid ${name}: use comma-separated http(s) URLs`);
    return list;
  };
  const depositWatch = { tronUrls: urls("TRON_RPC_URLS", e.TRON_RPC_URLS), bscUrls: urls("BSC_RPC_URLS", e.BSC_RPC_URLS), intervalMs: e.DEPOSIT_WATCH_MS, lookbackMs: e.DEPOSIT_WATCH_LOOKBACK_H * 3_600_000 };

  let mode: AggregatorConfig["mode"] = { type: "auto" };
  if (e.RATE_SOURCE_MODE !== "auto") {
    const m = /^manual:(.+)$/.exec(e.RATE_SOURCE_MODE);
    const s = m ? source.safeParse(m[1]) : null;
    if (!s?.success) throw new Error('Invalid RATE_SOURCE_MODE: use "auto" or "manual:<indodax|tokocrypto>"');
    mode = { type: "manual", source: s.data as SourceId };
  }

  return {
    host: e.HOST,
    port: e.PORT,
    statusToken: e.MARKET_WORKER_TOKEN,
    ssePushMs: e.SSE_PUSH_MS,
    configSyncMs: e.CONFIG_SYNC_MS,
    restPollMs: e.REST_POLL_MS,
    restFallback: e.REST_FALLBACK === "true",
    depositWatch,
    aggregator: {
      ...defaultAggregatorConfig,
      priority: priority as SourceId[],
      mode,
      basis: e.RATE_BASIS,
      staleMs: e.RATE_STALE_MS,
      sanityBandPct: e.RATE_SANITY_BAND_PCT,
      discrepancyAction: e.RATE_DISCREPANCY_ACTION,
      priceBounds: { min: e.RATE_PRICE_MIN, max: e.RATE_PRICE_MAX },
    },
    indodax: { token: e.INDODAX_WS_TOKEN, wsUrl: e.INDODAX_WS_URL, restBase: e.INDODAX_REST_BASE },
    tokocrypto: { wsUrl: e.TOKOCRYPTO_WS_URL, restBase: e.TOKOCRYPTO_REST_BASE, metaBase: e.TOKOCRYPTO_META_BASE },
  };
}
