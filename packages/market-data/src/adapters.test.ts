import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { WebSocketServer } from "ws";
import { afterEach, describe, expect, it } from "vitest";
import { IndodaxAdapter } from "./adapters/indodax.js";
import { TokocryptoAdapter } from "./adapters/tokocrypto.js";
import { INDODAX_TEST_TOKEN, startMockIndodax, startMockTokocrypto, type MockExchange } from "./mock/exchanges.js";
import type { MarketAdapter, NormalizedTick } from "./types.js";

const cleanup: Array<() => Promise<void>> = [];
afterEach(async () => {
  for (const fn of cleanup.splice(0)) await fn();
});

async function waitFor<T>(fn: () => T | undefined | false | null, timeoutMs = 4000, label = "condition"): Promise<T> {
  const start = Date.now();
  for (;;) {
    const v = fn();
    if (v) return v;
    if (Date.now() - start > timeoutMs) throw new Error(`timed out waiting for ${label}`);
    await new Promise((r) => setTimeout(r, 20));
  }
}

const fast = {
  backoff: { baseMs: 40, maxMs: 200, jitter: 0 },
  pingIntervalMs: 200,
  silenceMs: 800,
  restPollMs: 150,
  wsGraceMs: 200,
  quietRefreshMs: 500,
  handshakeTimeoutMs: 1000,
};

async function indodax(m: MockExchange, extra: Partial<ConstructorParameters<typeof IndodaxAdapter>[0]> = {}) {
  const a = new IndodaxAdapter({ wsUrl: m.wsUrl, restBase: m.url, token: INDODAX_TEST_TOKEN, ...fast, ...extra });
  cleanup.push(() => a.stop());
  return a;
}
async function toko(m: MockExchange, extra: Partial<ConstructorParameters<typeof TokocryptoAdapter>[0]> = {}) {
  const a = new TokocryptoAdapter({ wsUrl: m.wsUrl, restBase: m.url, metaBase: m.url, ...fast, ...extra });
  cleanup.push(() => a.stop());
  return a;
}
function collect(a: MarketAdapter) {
  const ticks: NormalizedTick[] = [];
  a.on("tick", (t) => ticks.push(t));
  return ticks;
}

describe("IndodaxAdapter against a protocol-faithful mock", () => {
  it("authenticates, subscribes and emits normalized bid/ask ticks over WebSocket", async () => {
    const m = await startMockIndodax({ bid: 16500 });
    cleanup.push(() => m.close());
    const a = await indodax(m);
    const ticks = collect(a);
    await a.start();
    const t = await waitFor(() => ticks.find((x) => x.transport === "ws" && x.bid && x.ask), 4000, "ws tick");
    expect(t).toMatchObject({ source: "indodax", pair: "USDT/IDR", bid: "16500", ask: "16505", transport: "ws" });
    expect(a.status()).toMatchObject({ state: "connected", marketVerified: true, reconnectAttempts: 0, restPollingActive: false });
  });

  it("refuses to run when the market is missing or in maintenance", async () => {
    for (const mode of ["pairListed", "pairMaintenance"] as const) {
      const m = await startMockIndodax();
      cleanup.push(() => m.close());
      if (mode === "pairListed") m.control.pairListed = false;
      else m.control.pairMaintenance = true;
      const a = await indodax(m);
      await a.start();
      expect(a.status()).toMatchObject({ state: "error", marketVerified: false });
      expect(m.connections()).toBe(0);
      expect(a.latest()).toBeNull();
    }
  });

  it("continues (unverified) when the market check cannot be performed", async () => {
    const m = await startMockIndodax();
    cleanup.push(() => m.close());
    m.control.restUp = false; // /api/pairs fails with 503
    const a = await indodax(m);
    const ticks = collect(a);
    await a.start();
    await waitFor(() => ticks.find((t) => t.transport === "ws"), 4000, "ws tick");
    expect(a.status().marketVerified).toBeNull();
  });

  it("rejects a bad token and keeps retrying with backoff instead of spinning", async () => {
    const m = await startMockIndodax();
    cleanup.push(() => m.close());
    const a = new IndodaxAdapter({ wsUrl: m.wsUrl, restBase: m.url, token: "wrong", ...fast, restFallback: false });
    cleanup.push(() => a.stop());
    await a.start();
    await waitFor(() => m.connections() >= 3, 4000, "3 attempts");
    expect(a.status().lastError).toContain("authentication rejected");
    expect(a.latest()).toBeNull();
    expect(m.connections()).toBeLessThan(15);
  });

  it("reconnects after the server drops the connection and resumes ticks", async () => {
    const m = await startMockIndodax();
    cleanup.push(() => m.close());
    const a = await indodax(m);
    const ticks = collect(a);
    await a.start();
    await waitFor(() => ticks.find((t) => t.transport === "ws"), 4000, "first tick");
    const before = ticks.length;
    m.dropClients();
    await waitFor(() => m.connections() >= 2, 4000, "second connection");
    m.control.bid = 16510;
    await waitFor(() => ticks.slice(before).find((t) => t.transport === "ws" && t.bid === "16510"), 4000, "tick after reconnect");
    expect(a.status()).toMatchObject({ state: "connected", reconnectAttempts: 0 });
  });

  it("serves prices over REST while the WebSocket is unreachable, labelled as rest", async () => {
    const m = await startMockIndodax({ bid: 16500 });
    cleanup.push(() => m.close());
    const a = await indodax(m, { wsUrl: "ws://127.0.0.1:1/ws/" }); // nothing listens on port 1
    const ticks = collect(a);
    await a.start();
    const t = await waitFor(() => ticks.find((x) => x.transport === "rest"), 4000, "rest tick");
    expect(t).toMatchObject({ bid: "16500", ask: "16505", transport: "rest" });
    expect(a.status().restPollingActive).toBe(true);
    expect(a.status().reconnectAttempts).toBeGreaterThan(0);
  });

  it("stops REST polling once the WebSocket delivers again", async () => {
    const m = await startMockIndodax({ bid: 16500 });
    cleanup.push(() => m.close());
    // Start with ws pointing at a wrong port, then fix it by reusing the same adapter through a second adapter is not possible,
    // so emulate an outage: drop clients and stop publishing, then resume.
    const a = await indodax(m);
    const ticks = collect(a);
    await a.start();
    await waitFor(() => ticks.find((t) => t.transport === "ws"), 4000, "ws tick");
    m.control.publish = false;
    m.dropClients();
    await waitFor(() => ticks.find((t) => t.transport === "rest"), 5000, "rest tick during outage");
    m.control.publish = true;
    await waitFor(() => a.status().restPollingActive === false && a.status().transport === "ws", 5000, "back on ws");
  });

  it("refreshes over REST when the socket is up but silent (stuck feed), without claiming ws freshness", async () => {
    const m = await startMockIndodax({ bid: 16500 });
    cleanup.push(() => m.close());
    const a = await indodax(m);
    const ticks = collect(a);
    await a.start();
    await waitFor(() => ticks.find((t) => t.transport === "ws"), 4000, "ws tick");
    m.control.publish = false;
    m.control.bid = 16520;
    const t = await waitFor(() => ticks.find((x) => x.transport === "rest" && x.bid === "16520"), 4000, "quiet refresh");
    expect(t.transport).toBe("rest");
  });

  it("honours HTTP 429 by pausing REST polling", async () => {
    const m = await startMockIndodax();
    cleanup.push(() => m.close());
    const a = await indodax(m, { wsUrl: "ws://127.0.0.1:1/ws/" });
    await a.start(); // market check consumes no forced status because we set it after
    m.control.restForceStatus = 429;
    await waitFor(() => a.status().rateLimitedUntil, 4000, "rate limit recorded");
    expect(a.status().lastError).toContain("rate limited");
  });

  it("a crossed book (bid above ask) is rejected, not published", async () => {
    const m = await startMockIndodax();
    cleanup.push(() => m.close());
    m.control.spread = -50;
    const a = await indodax(m, { restFallback: false });
    const ticks = collect(a);
    await a.start();
    await waitFor(() => a.status().lastError?.includes("crossed book"), 4000, "crossed book error");
    expect(ticks.filter((t) => t.bid && t.ask)).toHaveLength(0);
  });
});

describe("TokocryptoAdapter against a protocol-faithful mock", () => {
  it("subscribes to usdtidr@depth5 and emits best bid/ask", async () => {
    const m = await startMockTokocrypto({ bid: 16498 });
    cleanup.push(() => m.close());
    const a = await toko(m);
    const ticks = collect(a);
    await a.start();
    const t = await waitFor(() => ticks.find((x) => x.transport === "ws"), 4000, "ws tick");
    expect(t).toMatchObject({ source: "tokocrypto", bid: "16498", ask: "16503", transport: "ws" });
    expect(a.status()).toMatchObject({ state: "connected", marketVerified: true });
  });

  it("refuses to run when USDT_IDR is missing or not enabled for spot trading", async () => {
    for (const mode of ["pairListed", "pairMaintenance"] as const) {
      const m = await startMockTokocrypto();
      cleanup.push(() => m.close());
      if (mode === "pairListed") m.control.pairListed = false;
      else m.control.pairMaintenance = true;
      const a = await toko(m);
      await a.start();
      expect(a.status()).toMatchObject({ state: "error", marketVerified: false });
      expect(m.connections()).toBe(0);
    }
  });

  it("falls back to REST depth when the socket is down", async () => {
    const m = await startMockTokocrypto({ bid: 16498 });
    cleanup.push(() => m.close());
    const a = await toko(m, { wsUrl: "ws://127.0.0.1:1/stream" });
    const ticks = collect(a);
    await a.start();
    const t = await waitFor(() => ticks.find((x) => x.transport === "rest"), 4000, "rest tick");
    expect(t).toMatchObject({ bid: "16498", ask: "16503" });
  });

  it("treats HTTP 418 (IP ban) as a long pause and records it", async () => {
    const m = await startMockTokocrypto();
    cleanup.push(() => m.close());
    const a = await toko(m, { wsUrl: "ws://127.0.0.1:1/stream" });
    await a.start();
    m.control.restForceStatus = 418;
    await waitFor(() => a.status().lastError?.includes("IP banned"), 4000, "ban recorded");
    expect(a.status().rateLimitedUntil).toBeGreaterThan(Date.now());
  });

  it("reconnects when the server goes silent (no data, no pongs)", async () => {
    // A server that accepts connections but never answers pings or sends data.
    let connections = 0;
    const http = createServer((req, res) => {
      if (req.url?.startsWith("/open/v1/common/symbols")) {
        res.writeHead(200, { "content-type": "application/json" });
        return res.end(JSON.stringify({ code: 0, data: { list: [{ symbol: "USDT_IDR", spotTradingEnable: 1 }] } }));
      }
      res.writeHead(503).end();
    });
    const wss = new WebSocketServer({ server: http, path: "/stream", autoPong: false });
    wss.on("connection", () => void (connections += 1));
    await new Promise<void>((r) => http.listen(0, "127.0.0.1", r));
    const port = (http.address() as AddressInfo).port;
    cleanup.push(async () => {
      wss.clients.forEach((c) => c.terminate());
      wss.close();
      await new Promise<void>((r) => http.close(() => r()));
    });
    const a = new TokocryptoAdapter({ wsUrl: `ws://127.0.0.1:${port}/stream`, restBase: `http://127.0.0.1:${port}`, metaBase: `http://127.0.0.1:${port}`, ...fast, restFallback: false, silenceMs: 500, pingIntervalMs: 100 });
    cleanup.push(() => a.stop());
    await a.start();
    await waitFor(() => connections >= 2, 5000, "reconnect after silence");
    expect(a.status().lastError).toContain("no messages");
  });
});

describe("lifecycle", () => {
  it("stop() ends connections and timers, and start() is idempotent", async () => {
    const m = await startMockIndodax();
    cleanup.push(() => m.close());
    const a = await indodax(m);
    await Promise.all([a.start(), a.start()]);
    await waitFor(() => m.connections() >= 1, 3000, "connected");
    await a.stop();
    const n = m.connections();
    await new Promise((r) => setTimeout(r, 400));
    expect(m.connections()).toBe(n);
    expect(a.status().state).toBe("stopped");
  });
});
