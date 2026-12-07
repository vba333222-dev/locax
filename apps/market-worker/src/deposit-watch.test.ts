import { connect, type AddressInfo } from "node:net";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { depositWatchState, getWatchState, incomingTransfers, listIncomingTransfers, networks, seed, type ChainTransfer, type Db } from "@locax/db";
import { createTestDb } from "@locax/db/testing";
import { Aggregator } from "@locax/market-data";
import type { ChainClient } from "./chains/rpc-client";
import { startDepositWatch } from "./deposit-watch";
import { createWorkerServer } from "./server";

const TRON = "TXyzExampleAddressForTestsOnly000000000";
const BSC = "0x1111111111111111111111111111111111111111";
const HASH = "0x" + "ab".repeat(32);
const NOW = new Date("2026-12-07T12:00:00Z");
const log = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
const xfer = (over: Partial<ChainTransfer> = {}): ChainTransfer => ({ txHash: HASH, logIndex: 0, fromAddress: "TSender", toAddress: TRON, amountUsdt: "1000.000000", rawValue: "1000000000", decimals: 6, blockTime: new Date("2026-12-07T11:00:00Z"), blockNumber: 100, ...over });

let db: Db;
let close: () => Promise<void>;
beforeAll(async () => {
  ({ db, close } = await createTestDb());
});
afterAll(() => close());
beforeEach(async () => {
  await db.delete(incomingTransfers);
  await db.delete(depositWatchState);
  await seed(db);
  await db.update(networks).set({ enabled: true, depositAddress: TRON }).where(eq(networks.id, "trc20"));
  await db.update(networks).set({ enabled: true, depositAddress: BSC }).where(eq(networks.id, "bep20"));
  vi.clearAllMocks();
});

const fake = (over: Partial<ChainClient> = {}): ChainClient & { fetchSince: ReturnType<typeof vi.fn>; lookup: ReturnType<typeof vi.fn> } => ({
  fetchSince: vi.fn(async () => ({ items: [], scannedToBlock: 1 })),
  lookup: vi.fn(async () => []),
  ...over,
}) as never;
const watch = (clients: { "TRC-20": ChainClient; "BEP-20": ChainClient }) => startDepositWatch({ db, log, clients, intervalMs: 3_600_000, lookbackMs: 24 * 3_600_000, now: () => NOW });

describe("deposit watch", () => {
  it("stores what the client returns and marks the network watching", async () => {
    const tron = fake({ fetchSince: vi.fn(async () => ({ items: [xfer()], scannedToBlock: 500 })) });
    const w = watch({ "TRC-20": tron, "BEP-20": fake() });
    await w.tickOnce();
    w.stop();
    expect((await listIncomingTransfers(db, {})).map((r) => [r.networkId, r.amountUsdt])).toEqual([["trc20", "1000.00000000"]]);
    expect(await getWatchState(db, "trc20", TRON)).toMatchObject({ state: "watching", scannedToBlock: 500, lastError: null, lastOkAt: NOW });
    expect(tron.fetchSince.mock.calls[0]![1]).toEqual({ since: new Date(NOW.getTime() - 24 * 3_600_000), scannedToBlock: null });
  });

  it("an API failure marks the network error and stores nothing; a later network in the same tick still succeeds", async () => {
    // watchTargets sorts bep20 before trc20, so the failing BEP-20 target is scanned first
    const bsc = fake({ fetchSince: vi.fn(async () => { throw new Error("BEP-20 rpc: 429"); }) });
    const tron = fake({ fetchSince: vi.fn(async () => ({ items: [xfer()], scannedToBlock: 900 })) });
    const w = watch({ "TRC-20": tron, "BEP-20": bsc });
    await w.tickOnce();
    w.stop();
    expect(bsc.fetchSince.mock.invocationCallOrder[0]).toBeLessThan(tron.fetchSince.mock.invocationCallOrder[0]!);
    expect(await getWatchState(db, "bep20", BSC)).toMatchObject({ state: "error", lastError: "BEP-20 rpc: 429" });
    expect(await getWatchState(db, "trc20", TRON)).toMatchObject({ state: "watching", scannedToBlock: 900 });
    expect((await listIncomingTransfers(db, {})).map((r) => r.networkId)).toEqual(["trc20"]);
  });

  it("with a cursor, since is the lookback floor, never the newest stored transfer (that could skip unread blocks)", async () => {
    // the cursor (500) stalled behind a transfer stored by a hash lookup at 11:55, newer than anything the scan reached
    const tron = fake({ fetchSince: vi.fn(async () => ({ items: [xfer({ blockTime: new Date("2026-12-07T11:55:00Z") })], scannedToBlock: 500 })) });
    const w = watch({ "TRC-20": tron, "BEP-20": fake() });
    await w.tickOnce();
    await w.tickOnce();
    w.stop();
    expect(tron.fetchSince.mock.calls[1]![1]).toEqual({ since: new Date(NOW.getTime() - 24 * 3_600_000), scannedToBlock: 500 });
    expect(await listIncomingTransfers(db, {})).toHaveLength(1); // re-reading the same range stores nothing new
  });

  it("the first scan (no cursor) starts at the newest stored transfer minus 10 minutes", async () => {
    await db.insert(incomingTransfers).values({ ...xfer(), networkId: "trc20", txHash: "ab".repeat(32) });
    const tron = fake();
    const w = watch({ "TRC-20": tron, "BEP-20": fake() });
    await w.tickOnce();
    w.stop();
    expect(tron.fetchSince.mock.calls[0]![1]).toEqual({ since: new Date("2026-12-07T10:50:00Z"), scannedToBlock: null });
  });

  it("an old transfer never pushes since earlier than the lookback", async () => {
    const tron = fake({ fetchSince: vi.fn(async () => ({ items: [xfer({ blockTime: new Date("2026-11-01T00:00:00Z") })], scannedToBlock: 5 })) });
    const w = watch({ "TRC-20": tron, "BEP-20": fake() });
    await w.tickOnce();
    await w.tickOnce();
    w.stop();
    expect(tron.fetchSince.mock.calls[1]![1].since).toEqual(new Date(NOW.getTime() - 24 * 3_600_000));
  });

  it("a standard the watcher does not read is skipped", async () => {
    await db.update(networks).set({ standard: "ERC-20" }).where(eq(networks.id, "bep20"));
    const bsc = fake();
    const w = watch({ "TRC-20": fake(), "BEP-20": bsc });
    await w.tickOnce();
    w.stop();
    await db.update(networks).set({ standard: "BEP-20" }).where(eq(networks.id, "bep20"));
    expect(bsc.fetchSince).not.toHaveBeenCalled();
  });

  it("ticks never overlap", async () => {
    let release!: () => void;
    const tron = fake({ fetchSince: vi.fn(() => new Promise<never>((r) => { release = () => r({ items: [], scannedToBlock: 1 } as never); })) });
    const w = watch({ "TRC-20": tron, "BEP-20": fake() });
    const first = w.tickOnce();
    await vi.waitFor(() => expect(tron.fetchSince).toHaveBeenCalled());
    await w.tickOnce(); // skipped
    release();
    await first;
    w.stop();
    expect(tron.fetchSince).toHaveBeenCalledTimes(1);
  });

  it("lookup stores a found transfer once", async () => {
    const tron = fake({ lookup: vi.fn(async () => [xfer()]) });
    const w = watch({ "TRC-20": tron, "BEP-20": fake() });
    expect(await w.lookup(HASH.toUpperCase().replace("0X", "0x"))).toEqual({ stored: 1, found: 1 });
    expect(await w.lookup(HASH)).toEqual({ stored: 0, found: 1 });
    w.stop();
    expect(tron.lookup.mock.calls[0]![1].map((t: { address: string }) => t.address)).toEqual([TRON]);
    expect(await listIncomingTransfers(db, {})).toHaveLength(1);
  });

  it("lookup: an error on one chain does not hide a hit on the other; all failing throws", async () => {
    const bad = fake({ lookup: vi.fn(async () => { throw new Error("TRC-20 rpc: timeout"); }) });
    const hit = fake({ lookup: vi.fn(async () => [xfer({ toAddress: BSC.toUpperCase().replace("0X", "0x") })]) });
    const w = watch({ "TRC-20": bad, "BEP-20": hit });
    expect(await w.lookup(HASH)).toEqual({ stored: 1, found: 1 });
    expect((await listIncomingTransfers(db, {}))[0]!.networkId).toBe("bep20");
    const w2 = watch({ "TRC-20": bad, "BEP-20": fake({ lookup: vi.fn(async () => { throw new Error("BEP-20 rpc: 429"); }) }) });
    await expect(w2.lookup(HASH)).rejects.toThrow("TRC-20 rpc: timeout; BEP-20 rpc: 429");
    w.stop();
    w2.stop();
  });
});

describe("POST /v1/deposits/lookup", () => {
  const TOKEN = "t".repeat(20);
  async function serve(opts: { depositLookup?: (h: string) => Promise<{ stored: number; found: number }>; statusToken?: string }) {
    const w = createWorkerServer({ aggregator: new Aggregator([], {}), ...opts });
    await new Promise<void>((r) => w.server.listen(0, "127.0.0.1", r));
    const base = `http://127.0.0.1:${(w.server.address() as AddressInfo).port}/v1/deposits/lookup`;
    return { base, close: w.close };
  }
  const post = (base: string, body: unknown, token?: string) => fetch(base, { method: "POST", headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: typeof body === "string" ? body : JSON.stringify(body) });

  it("lookup endpoint needs the token", async () => {
    const depositLookup = vi.fn(async () => ({ stored: 1, found: 2 }));
    const s = await serve({ depositLookup, statusToken: TOKEN });
    expect((await post(s.base, { txHash: HASH })).status).toBe(401);
    expect((await post(s.base, { txHash: HASH }, "x".repeat(20))).status).toBe(401);
    const ok = await post(s.base, { txHash: `  ${HASH} ` }, TOKEN);
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual({ stored: 1, found: 2 });
    expect(depositLookup).toHaveBeenCalledWith(HASH);
    await s.close();
  });

  it("a client that drops mid-body cannot crash the server", async () => {
    const unhandled = vi.fn();
    process.on("unhandledRejection", unhandled);
    const s = await serve({ depositLookup: async () => ({ stored: 0, found: 0 }), statusToken: TOKEN });
    const { port } = new URL(s.base);
    await new Promise<void>((done) => {
      const sock = connect(Number(port), "127.0.0.1", () => {
        sock.write(`POST /v1/deposits/lookup HTTP/1.1\r\nhost: x\r\nauthorization: Bearer ${TOKEN}\r\ncontent-type: application/json\r\ncontent-length: 200\r\n\r\n{"txHash":"`);
        setTimeout(() => sock.destroy(), 50);
      });
      sock.on("error", () => {});
      sock.on("close", () => done());
    });
    await new Promise((r) => setTimeout(r, 200));
    process.off("unhandledRejection", unhandled);
    expect(unhandled).not.toHaveBeenCalled();
    expect((await post(s.base, { txHash: HASH }, TOKEN)).status).toBe(200);
    await s.close();
  });

  it("rejects bad bodies with 400 and reports a chain failure as 502", async () => {
    const s = await serve({ depositLookup: async () => { throw new Error("TRC-20 rpc: 429"); }, statusToken: TOKEN });
    for (const b of ["not json", {}, { txHash: 5 }, { txHash: "short" }, { txHash: "a".repeat(131) }, { txHash: HASH, pad: "x".repeat(5000) }]) expect((await post(s.base, b, TOKEN)).status).toBe(400);
    const r = await post(s.base, { txHash: HASH }, TOKEN);
    expect(r.status).toBe(502);
    expect(await r.json()).toEqual({ error: "LOOKUP_FAILED", message: "TRC-20 rpc: 429" });
    await s.close();
  });

  it("is 404 without a lookup function or without a token", async () => {
    const a = await serve({ statusToken: TOKEN });
    expect((await post(a.base, { txHash: HASH }, TOKEN)).status).toBe(404);
    await a.close();
    const b = await serve({ depositLookup: async () => ({ stored: 0, found: 0 }) });
    expect((await post(b.base, { txHash: HASH })).status).toBe(404);
    await b.close();
  });
});
