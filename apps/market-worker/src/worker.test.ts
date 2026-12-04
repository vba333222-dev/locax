import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { Aggregator, IndodaxAdapter, TokocryptoAdapter } from "@locax/market-data";
import { INDODAX_TEST_TOKEN, startMockIndodax, startMockTokocrypto } from "@locax/market-data/mock";
import { loadConfig } from "./config";
import { createWorkerServer } from "./server";

const cleanup: Array<() => Promise<void>> = [];
afterEach(async () => {
  for (const f of cleanup.splice(0).reverse()) await f();
});

const fast = { backoff: { baseMs: 40, maxMs: 200, jitter: 0 }, pingIntervalMs: 200, silenceMs: 800, restPollMs: 150, wsGraceMs: 200, quietRefreshMs: 400, handshakeTimeoutMs: 1000 };

async function stack(opts: { staleMs?: number; statusToken?: string; ssePushMs?: number } = {}) {
  const ix = await startMockIndodax({ bid: 16500 });
  const tk = await startMockTokocrypto({ bid: 16498 });
  const agg = new Aggregator(
    [
      new IndodaxAdapter({ wsUrl: ix.wsUrl, restBase: ix.url, token: INDODAX_TEST_TOKEN, ...fast }),
      new TokocryptoAdapter({ wsUrl: tk.wsUrl, restBase: tk.url, metaBase: tk.url, ...fast }),
    ],
    { staleMs: opts.staleMs ?? 30_000 },
  );
  const w = createWorkerServer({ aggregator: agg, statusToken: opts.statusToken, ssePushMs: opts.ssePushMs ?? 100, keepaliveMs: 100 });
  await new Promise<void>((r) => w.server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(w.server.address() as AddressInfo).port}`;
  cleanup.push(async () => {
    await w.close();
    await agg.stop();
    await ix.close();
    await tk.close();
  });
  await agg.start();
  return { ix, tk, agg, base };
}

async function until<T>(fn: () => Promise<T | false | undefined>, ms = 5000): Promise<T> {
  const t = Date.now();
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() - t > ms) throw new Error("timeout");
    await new Promise((r) => setTimeout(r, 30));
  }
}

describe("market-worker HTTP", () => {
  it("serves a public rate with no internals", async () => {
    const { base } = await stack();
    const body = await until(async () => {
      const j = await (await fetch(`${base}/v1/rate`)).json();
      return j.status === "ok" ? j : false;
    });
    expect(body).toMatchObject({ status: "ok", rate: "16500", source: "indodax", basis: "bid", transport: "ws" });
    expect(Object.keys(body).sort()).toEqual(["ageMs", "basis", "degradedReason", "generatedAt", "pair", "rate", "source", "staleMs", "status", "transport", "unavailableReason"]);
    expect(JSON.stringify(body)).not.toMatch(/error|token|sources/i);
    const res = await fetch(`${base}/v1/rate`);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("healthz, 404 and method checks", async () => {
    const { base } = await stack();
    expect((await fetch(`${base}/healthz`)).status).toBe(200);
    expect((await fetch(`${base}/nope`)).status).toBe(404);
    expect((await fetch(`${base}/v1/rate`, { method: "POST" })).status).toBe(405);
  });

  it("/v1/status is disabled without a token, and protected with one", async () => {
    const off = await stack();
    expect((await fetch(`${off.base}/v1/status`)).status).toBe(404);
    const on = await stack({ statusToken: "a-long-enough-secret-token" });
    expect((await fetch(`${on.base}/v1/status`)).status).toBe(401);
    expect((await fetch(`${on.base}/v1/status`, { headers: { authorization: "Bearer wrong-wrong-wrong-wr" } })).status).toBe(401);
    const ok = await fetch(`${on.base}/v1/status`, { headers: { authorization: "Bearer a-long-enough-secret-token" } });
    expect(ok.status).toBe(200);
    const j = await ok.json();
    expect(j.snapshot.sources).toHaveLength(2);
    expect(j.config.staleMs).toBe(30_000);
  });

  it("streams rate events over SSE, including the initial frame, and keepalives", async () => {
    const { base, ix } = await stack({ ssePushMs: 5000 });
    const res = await fetch(`${base}/v1/rate/stream`);
    expect(res.headers.get("content-type")).toContain("text/event-stream");
    const reader = res.body!.getReader();
    const dec = new TextDecoder();
    let buf = "";
    const read = async (pred: (s: string) => boolean) => {
      const t = Date.now();
      while (!pred(buf)) {
        if (Date.now() - t > 5000) throw new Error(`SSE timeout, got: ${buf}`);
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value);
      }
    };
    await read((s) => s.includes("event: rate"));
    await read((s) => s.includes(": keepalive"));
    ix.control.bid = 16530; // a change must be pushed without waiting for the interval
    await read((s) => s.includes('"rate":"16530"'));
    await reader.cancel();
  });

  it("becomes unavailable (no rate) once every source has gone quiet past the stale window", async () => {
    const { base, ix, tk } = await stack({ staleMs: 1500 });
    await until(async () => ((await (await fetch(`${base}/v1/rate`)).json()).status === "ok" ? true : false));
    ix.control.publish = false;
    tk.control.publish = false;
    ix.control.restUp = false;
    tk.control.restUp = false;
    const j = await until(async () => {
      const x = await (await fetch(`${base}/v1/rate`)).json();
      return x.status === "unavailable" ? x : false;
    }, 8000);
    expect(j).toMatchObject({ rate: null, source: null, unavailableReason: "NO_FRESH_DATA" });
    // recovery
    ix.control.restUp = true;
    ix.control.publish = true;
    await until(async () => ((await (await fetch(`${base}/v1/rate`)).json()).rate ? true : false), 8000);
  });
});

describe("config", () => {
  const base = { INDODAX_WS_TOKEN: "tok" };
  it("applies defaults", () => {
    const c = loadConfig(base);
    expect(c).toMatchObject({ host: "127.0.0.1", port: 4100, restFallback: true });
    expect(c.aggregator).toMatchObject({ priority: ["indodax", "tokocrypto"], basis: "bid", staleMs: 30_000, mode: { type: "auto" } });
  });
  it("reads overrides", () => {
    const c = loadConfig({ ...base, RATE_SOURCE_PRIORITY: "tokocrypto,indodax", RATE_SOURCE_MODE: "manual:tokocrypto", RATE_BASIS: "mid", RATE_STALE_MS: "10000", RATE_DISCREPANCY_ACTION: "block" });
    expect(c.aggregator).toMatchObject({ priority: ["tokocrypto", "indodax"], mode: { type: "manual", source: "tokocrypto" }, basis: "mid", staleMs: 10_000, discrepancyAction: "block" });
  });
  it.each([
    [{ INDODAX_WS_TOKEN: "" }],
    [{ ...base, RATE_SOURCE_PRIORITY: "binance" }],
    [{ ...base, RATE_SOURCE_MODE: "manual:foo" }],
    [{ ...base, RATE_BASIS: "avg" }],
    [{ ...base, RATE_STALE_MS: "0" }],
    [{ ...base, RATE_SANITY_BAND_PCT: "2%" }],
    [{ ...base, MARKET_WORKER_TOKEN: "short" }],
  ])("rejects invalid config %j", (env) => {
    expect(() => loadConfig(env)).toThrow();
  });
});

describe("config sync from the database", () => {
  it("applies rate_config, falls back to env defaults when cleared, and keeps the last config on read errors", async () => {
    const { createTestDb } = await import("@locax/db/testing");
    const { setSetting } = await import("@locax/db");
    const { startConfigSync } = await import("./config-sync");
    const { defaultAggregatorConfig, Aggregator: Agg } = await import("@locax/market-data");
    const { db, close } = await createTestDb();
    const agg = new Agg([], defaultAggregatorConfig);
    const logs: string[] = [];
    const log = { info: (m: string) => logs.push(m), warn: (m: string) => logs.push(`WARN ${m}`), error() {} };
    const sync = startConfigSync({ aggregator: agg, db, envDefaults: defaultAggregatorConfig, log, intervalMs: 3_600_000 });
    try {
      await sync.syncOnce();
      expect(agg.config().basis).toBe("bid");
      await setSetting(db, "rate_config", { priority: ["tokocrypto", "indodax"], mode: { type: "manual", source: "tokocrypto" }, basis: "mid", staleMs: 12_000, sanityBandPct: "1", discrepancyAction: "block" }, "admin");
      await sync.syncOnce();
      expect(agg.config()).toMatchObject({ basis: "mid", staleMs: 12_000, discrepancyAction: "block", mode: { type: "manual", source: "tokocrypto" }, priority: ["tokocrypto", "indodax"] });
      expect(agg.config().priceBounds).toEqual(defaultAggregatorConfig.priceBounds); // bounds stay env-controlled
      await setSetting(db, "rate_config", null, "admin");
      await sync.syncOnce();
      expect(agg.config()).toMatchObject({ basis: "bid", staleMs: 30_000, mode: { type: "auto" } });
      await close(); // simulate the database going away
      await sync.syncOnce();
      expect(agg.config().basis).toBe("bid");
      expect(logs.some((l) => l.startsWith("WARN rate config sync failed"))).toBe(true);
    } finally {
      sync.stop();
    }
  }, 15_000); // an in-process Postgres (PGlite) starts slowly on a busy machine; the logic itself takes milliseconds
});
