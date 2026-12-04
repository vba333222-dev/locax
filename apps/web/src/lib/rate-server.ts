export type RateMode = "demo" | "live";

/**
 * "demo" (default) shows the fixed placeholder rate with a permanent badge.
 * "live" reads the market-worker through our own API routes. Pages are statically generated, so this is
 * fixed at build/start time: change it and rebuild. Anything other than the exact string "live" means demo.
 */
export function getRateMode(): RateMode {
  return process.env.RATE_MODE === "live" ? "live" : "demo";
}

export const WORKER_URL = (process.env.MARKET_WORKER_URL ?? "http://127.0.0.1:4100").replace(/\/$/, "");

/** Same shape the worker returns, used when the worker itself is unreachable. Never contains a price. */
export const WORKER_DOWN = {
  status: "unavailable",
  unavailableReason: "NO_FRESH_DATA",
  degradedReason: null,
  pair: "USDT/IDR",
  basis: "bid",
  rate: null,
  source: null,
  transport: null,
  ageMs: null,
  staleMs: 30_000,
  generatedAt: 0,
} as const;

// Minimal in-memory limiter. Per-process, so it is a courtesy guard, not a security boundary.
// x-forwarded-for is only trustworthy behind our own reverse proxy (documented in ARCHITECTURE.md).
const hits = new Map<string, { n: number; reset: number }>();
export function clientKey(req: Request): string {
  return (req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown").trim() || "unknown";
}
export function allow(key: string, limit = 60, windowMs = 60_000, now = Date.now()): boolean {
  const e = hits.get(key);
  if (!e || now >= e.reset) {
    hits.set(key, { n: 1, reset: now + windowMs });
    if (hits.size > 5000) for (const [k, v] of hits) if (now >= v.reset) hits.delete(k);
    return true;
  }
  e.n += 1;
  return e.n <= limit;
}

const streams = new Map<string, number>();
export function openStream(key: string, max = 3): (() => void) | null {
  const n = streams.get(key) ?? 0;
  if (n >= max) return null;
  streams.set(key, n + 1);
  let done = false;
  return () => {
    if (done) return;
    done = true;
    const m = (streams.get(key) ?? 1) - 1;
    if (m <= 0) streams.delete(key);
    else streams.set(key, m);
  };
}
