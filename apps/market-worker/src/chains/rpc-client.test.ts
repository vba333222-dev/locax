import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tronHexToBase58, type WatchTarget } from "@locax/db";
import { addressTopic, CHAINS, TRANSFER_TOPIC } from "./logs";
import { rpcLogClient } from "./rpc-client";
import tronLogs from "./fixtures/tron-logs.json";
import bscReceipt from "./fixtures/bsc-receipt.json";

type Call = { path: string; method: string; params: any[] };
type Reply = { status?: number; body?: unknown; raw?: string; hang?: boolean };

// A local JSON-RPC fake: each test sets `handler`; every request lands in `calls`.
let server: Server;
let base: string;
let calls: Call[] = [];
let handler: (c: Call) => Reply = () => ({ body: { jsonrpc: "2.0", id: 1, result: null } });

beforeAll(async () => {
  server = createServer((req, res) => {
    let data = "";
    req.on("data", (d) => (data += d));
    req.on("end", () => {
      const j = JSON.parse(data);
      const call = { path: req.url!, method: j.method, params: j.params };
      calls.push(call);
      const r = handler(call);
      if (r.hang) return;
      res.statusCode = r.status ?? 200;
      res.end(r.raw ?? JSON.stringify({ jsonrpc: "2.0", id: j.id, ...(r.body as object) }));
    });
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.closeAllConnections();
  server.close();
});
afterEach(() => {
  calls = [];
  vi.useRealTimers();
});

const hex = (n: number) => `0x${n.toString(16)}`;
const HEAD = 1_000_100;
const TRON_US = tronHexToBase58(`0x${tronLogs[0]!.topics[2]!.slice(-40)}`);
const BSC_US = "0x1Ef25B4B44627b1bF63293034156E8DDc308C8E9";
const tronTarget: WatchTarget = { networkId: "n1", standard: "TRC-20", address: TRON_US, minConfirmations: 20 };
const bscTarget: WatchTarget = { networkId: "n2", standard: "BEP-20", address: BSC_US, minConfirmations: 15 };
const happy = (c: Call): Reply => ({ body: { result: c.method === "eth_blockNumber" ? hex(HEAD) : [] } });
const getLogs = () => calls.filter((c) => c.method === "eth_getLogs").map((c) => c.params[0]);
// the watcher's `since` is always at least 10 minutes back; an old one leaves the cursor in charge
const OLD = new Date(0);

describe("rpcLogClient.fetchSince", () => {
  it("scans windows only up to the confirmed head, re-reading about 5 minutes of blocks before the cursor", async () => {
    handler = happy;
    const c = rpcLogClient({ spec: CHAINS["BEP-20"], urls: [`${base}/a`] });
    const r = await c.fetchSince(bscTarget, { since: OLD, scannedToBlock: 1_000_000 });
    const logs = getLogs();
    expect(logs).toHaveLength(1);
    // BSC: 5 min / 750 ms = 400 blocks of overlap
    expect(logs[0]).toMatchObject({ fromBlock: hex(1_000_001 - 400), toBlock: hex(1_000_086), address: CHAINS["BEP-20"].contract });
    expect(logs[0].topics).toEqual([TRANSFER_TOPIC, null, addressTopic("BEP-20", BSC_US)]);
    expect(r).toEqual({ items: [], scannedToBlock: 1_000_086 });
  });

  it("re-reads the overlap on TRON too (100 blocks), so blocks a lagging node skipped are read again", async () => {
    handler = happy;
    const c = rpcLogClient({ spec: CHAINS["TRC-20"], urls: [`${base}/a`] });
    const r = await c.fetchSince(tronTarget, { since: OLD, scannedToBlock: HEAD - 30 });
    expect(getLogs().map((l) => [l.fromBlock, l.toBlock])).toEqual([[hex(HEAD - 29 - 100), hex(HEAD - 19)]]);
    expect(r.scannedToBlock).toBe(HEAD - 19);
  });

  it("never moves the cursor backwards, and reads nothing past the confirmed head", async () => {
    handler = happy;
    const c = rpcLogClient({ spec: CHAINS["BEP-20"], urls: [`${base}/a`] });
    // a node far behind: even the overlap start is past its confirmed head (1_000_086)
    const r = await c.fetchSince(bscTarget, { since: OLD, scannedToBlock: 1_000_600 });
    expect(r.scannedToBlock).toBe(1_000_600);
    expect(getLogs()).toHaveLength(0);
    // a node a little behind: the overlap is re-read but the stored cursor is kept
    calls = [];
    const r2 = await c.fetchSince(bscTarget, { since: OLD, scannedToBlock: 1_000_200 });
    expect(getLogs().map((l) => [l.fromBlock, l.toBlock])).toEqual([[hex(1_000_201 - 400), hex(1_000_086)]]);
    expect(r2.scannedToBlock).toBe(1_000_200);
  });

  it("stops after maxWindows and resumes from scannedToBlock minus the overlap", async () => {
    handler = happy;
    const c = rpcLogClient({ spec: CHAINS["BEP-20"], urls: [`${base}/a`], windowBlocks: 200, maxWindows: 3 });
    const r1 = await c.fetchSince(bscTarget, { since: OLD, scannedToBlock: 100_000 });
    expect(getLogs().map((l) => [l.fromBlock, l.toBlock])).toEqual([[hex(99_601), hex(99_800)], [hex(99_801), hex(100_000)], [hex(100_001), hex(100_200)]]);
    expect(r1.scannedToBlock).toBe(100_200);
    calls = [];
    await c.fetchSince(bscTarget, { since: OLD, scannedToBlock: r1.scannedToBlock });
    expect(getLogs()[0]!.fromBlock).toBe(hex(100_201 - 400));
  });

  it("a cursor an hour behind resumes at cursor + 1 - overlap while that is inside the lookback floor", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-07T12:00:00Z"));
    handler = happy;
    const c = rpcLogClient({ spec: CHAINS["TRC-20"], urls: [`${base}/a`], maxWindows: 1 });
    // the watcher passes the lookback floor (24 h) as since once a cursor exists
    await c.fetchSince(tronTarget, { since: new Date(Date.now() - 24 * 3_600_000), scannedToBlock: HEAD - 1200 });
    expect(getLogs()[0]!.fromBlock).toBe(hex(HEAD - 1200 + 1 - 100));
  });

  it("a very old cursor starts no earlier than the lookback estimate", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-07T12:00:00Z"));
    handler = happy;
    const c = rpcLogClient({ spec: CHAINS["TRC-20"], urls: [`${base}/a`], maxWindows: 1 });
    await c.fetchSince(tronTarget, { since: new Date(Date.now() - 3_600_000), scannedToBlock: 5 });
    expect(getLogs()[0]!.fromBlock).toBe(hex(HEAD - 1200));
  });

  it("first run starts from the lookback estimate", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-07T12:00:00Z"));
    handler = happy;
    const c = rpcLogClient({ spec: CHAINS["TRC-20"], urls: [`${base}/a`], maxWindows: 1 });
    await c.fetchSince(tronTarget, { since: new Date(Date.now() - 3_600_000), scannedToBlock: null });
    expect(getLogs()[0]!.fromBlock).toBe(hex(HEAD - 1200));
  });

  it("the topic filter carries our address", async () => {
    handler = happy;
    const c = rpcLogClient({ spec: CHAINS["TRC-20"], urls: [`${base}/a`] });
    await c.fetchSince(tronTarget, { since: OLD, scannedToBlock: HEAD - 30 });
    expect(getLogs()[0]!.topics[2]).toBe(tronLogs[0]!.topics[2]);
  });

  it("returns parsed items for our address", async () => {
    handler = (c) => ({ body: { result: c.method === "eth_blockNumber" ? hex(HEAD) : tronLogs.slice(0, 1) } });
    const c = rpcLogClient({ spec: CHAINS["TRC-20"], urls: [`${base}/a`] });
    const r = await c.fetchSince(tronTarget, { since: OLD, scannedToBlock: HEAD - 30 });
    expect(r.items).toHaveLength(1);
    expect(r.items[0]!.toAddress).toBe(TRON_US);
  });

  it("falls back to the second URL when the first answers 429", async () => {
    handler = (c) => (c.path === "/a" ? { status: 429, raw: "slow down" } : happy(c));
    const c = rpcLogClient({ spec: CHAINS["BEP-20"], urls: [`${base}/a`, `${base}/b`] });
    const r = await c.fetchSince(bscTarget, { since: OLD, scannedToBlock: 1_000_000 });
    expect(r.scannedToBlock).toBe(1_000_086);
    expect(calls.some((x) => x.path === "/a")).toBe(true);
  });

  it("falls back on a JSON-RPC error, malformed JSON and a timeout", async () => {
    const bad: Reply[] = [{ body: { error: { code: -32005, message: "limit exceeded" } } }, { raw: "<html>" }, { hang: true }];
    for (const b of bad) {
      handler = (c) => (c.path === "/a" ? b : happy(c));
      const c = rpcLogClient({ spec: CHAINS["BEP-20"], urls: [`${base}/a`, `${base}/b`], timeoutMs: 200 });
      expect((await c.fetchSince(bscTarget, { since: OLD, scannedToBlock: 1_000_000 })).scannedToBlock).toBe(1_000_086);
    }
  });

  it("a null or non-array eth_getLogs result fails that URL instead of reading as no transfers", async () => {
    for (const bad of [null, {}, "0x"]) {
      calls = [];
      handler = (c) => ({ body: { result: c.method === "eth_blockNumber" ? hex(HEAD) : c.path === "/a" ? bad : tronLogs.slice(0, 1) } });
      const c = rpcLogClient({ spec: CHAINS["TRC-20"], urls: [`${base}/a`, `${base}/b`] });
      const r = await c.fetchSince(tronTarget, { since: OLD, scannedToBlock: HEAD - 30 });
      expect(r.items).toHaveLength(1);
      expect(calls.some((x) => x.path === "/b" && x.method === "eth_getLogs")).toBe(true);
    }
  });

  it("throws, and returns no scan position, when every URL answers a null eth_getLogs", async () => {
    handler = (c) => ({ body: { result: c.method === "eth_blockNumber" ? hex(HEAD) : null } });
    const c = rpcLogClient({ spec: CHAINS["TRC-20"], urls: [`${base}/a`, `${base}/b`] });
    await expect(c.fetchSince(tronTarget, { since: OLD, scannedToBlock: HEAD - 30 })).rejects.toThrow(/^TRC-20 rpc:/);
  });

  it("starts the next call at the URL that last answered", async () => {
    let failed = false;
    handler = (c) => {
      if (c.path === "/a" && !failed) {
        failed = true;
        return { status: 503, raw: "down" };
      }
      return happy(c);
    };
    const c = rpcLogClient({ spec: CHAINS["BEP-20"], urls: [`${base}/a`, `${base}/b`] });
    await c.fetchSince(bscTarget, { since: OLD, scannedToBlock: 1_000_000 });
    expect(calls.map((x) => x.path)).toEqual(["/a", "/b", "/b"]);
    calls = [];
    await c.fetchSince(bscTarget, { since: OLD, scannedToBlock: 1_000_000 });
    expect(calls[0]!.path).toBe("/b");
    expect(calls.every((x) => x.path === "/b")).toBe(true);
  });

  it("wraps around to the first URL when the remembered one fails", async () => {
    let bDown = false;
    let aOnce = true;
    handler = (c) => {
      if (c.path === "/a" && aOnce) {
        aOnce = false;
        return { status: 503, raw: "down" };
      }
      if (c.path === "/b" && bDown) return { status: 503, raw: "down" };
      return happy(c);
    };
    const c = rpcLogClient({ spec: CHAINS["BEP-20"], urls: [`${base}/a`, `${base}/b`] });
    await c.fetchSince(bscTarget, { since: OLD, scannedToBlock: 1_000_000 });
    bDown = true;
    calls = [];
    const r = await c.fetchSince(bscTarget, { since: OLD, scannedToBlock: 1_000_000 });
    expect(r.scannedToBlock).toBe(1_000_086);
    expect(calls.slice(0, 2).map((x) => x.path)).toEqual(["/b", "/a"]);
  });

  it("fills a missing blockTimestamp from the block, once per block", async () => {
    const { blockTimestamp, ...bare } = tronLogs[0]!;
    handler = (c) => ({ body: { result: c.method === "eth_blockNumber" ? hex(HEAD) : c.method === "eth_getBlockByNumber" ? { timestamp: blockTimestamp } : [bare, { ...bare, logIndex: "0x9" }] } });
    const c = rpcLogClient({ spec: CHAINS["TRC-20"], urls: [`${base}/a`] });
    const r = await c.fetchSince(tronTarget, { since: OLD, scannedToBlock: HEAD - 30 });
    expect(r.items).toHaveLength(2);
    expect(r.items[0]!.blockTime).toEqual(new Date(Number(blockTimestamp) * 1000));
    const blk = calls.filter((x) => x.method === "eth_getBlockByNumber");
    expect(blk.map((x) => x.params)).toEqual([[bare.blockNumber, false]]);
  });

  it("throws, and does not mark the window scanned, when the block time cannot be read", async () => {
    const { blockTimestamp, ...bare } = tronLogs[0]!;
    handler = (c) => (c.method === "eth_getBlockByNumber" ? { body: { result: null } } : { body: { result: c.method === "eth_blockNumber" ? hex(HEAD) : [bare] } });
    const c = rpcLogClient({ spec: CHAINS["TRC-20"], urls: [`${base}/a`] });
    await expect(c.fetchSince(tronTarget, { since: OLD, scannedToBlock: HEAD - 30 })).rejects.toThrow(/^TRC-20 rpc:/);
  });

  it("uses the next URL when the first answers a null or garbage head", async () => {
    for (const bad of [null, "0xzz", "0x0"]) {
      calls = [];
      handler = (c) => (c.path === "/a" && c.method === "eth_blockNumber" ? { body: { result: bad } } : happy(c));
      const c = rpcLogClient({ spec: CHAINS["BEP-20"], urls: [`${base}/a`, `${base}/b`] });
      const r = await c.fetchSince(bscTarget, { since: new Date(), scannedToBlock: null });
      expect(r.scannedToBlock).toBeGreaterThan(0);
      expect(Number.isInteger(r.scannedToBlock)).toBe(true);
      expect(calls.some((x) => x.path === "/b" && x.method === "eth_blockNumber")).toBe(true);
    }
  });

  it("throws when every URL answers a bad head", async () => {
    handler = () => ({ body: { result: "0xzz" } });
    const c = rpcLogClient({ spec: CHAINS["BEP-20"], urls: [`${base}/a`, `${base}/b`] });
    await expect(c.fetchSince(bscTarget, { since: new Date(), scannedToBlock: null })).rejects.toThrow(/^BEP-20 rpc:/);
  });

  it("throws with the reason when every URL fails", async () => {
    handler = () => ({ status: 503, raw: "down" });
    const c = rpcLogClient({ spec: CHAINS["BEP-20"], urls: [`${base}/a`, `${base}/b`] });
    await expect(c.fetchSince(bscTarget, { since: OLD, scannedToBlock: 1 })).rejects.toThrow(/^BEP-20 rpc: .*503/);
  });
});

describe("rpcLogClient.lookup", () => {
  const TX = "0x655954b886856468102fdebff9a46a03764be0f6dedb29fea6670ceac69578b0";
  const receipt = (over: object = {}) => ({ ...bscReceipt, ...over });
  const serve = (rec: unknown, head = 0x838ee00 + 14) => {
    handler = (c) => ({ body: { result: c.method === "eth_blockNumber" ? hex(head) : rec } });
  };
  const client = () => rpcLogClient({ spec: CHAINS["BEP-20"], urls: [`${base}/a`] });

  it("ignores failed and unconfirmed transactions", async () => {
    serve(null);
    expect(await client().lookup(TX, [bscTarget])).toEqual([]);
    serve(receipt({ status: "0x0" }));
    expect(await client().lookup(TX, [bscTarget])).toEqual([]);
    serve(receipt(), 0x838ee00 + 13); // 14 confirmations < 15
    expect(await client().lookup(TX, [bscTarget])).toEqual([]);
    serve(receipt(), 0x838ee00 + 14); // exactly 15
    const ok = await client().lookup(TX, [bscTarget]);
    expect(ok).toHaveLength(1);
    expect(ok[0]).toMatchObject({ toAddress: BSC_US, blockNumber: 0x838ee00 });
    expect(calls.find((c) => c.method === "eth_getTransactionReceipt")!.params).toEqual([TX]);
  });

  it("accepts a hash without 0x or in upper case", async () => {
    serve(receipt());
    await client().lookup(TX.slice(2).toUpperCase(), [bscTarget]);
    expect(calls.find((c) => c.method === "eth_getTransactionReceipt")!.params).toEqual([TX]);
  });

  it("drops a log whose block number is missing instead of treating it as confirmed", async () => {
    serve(receipt({ logs: bscReceipt.logs.map((l) => ({ ...l, blockNumber: null })) }));
    expect(await client().lookup(TX, [bscTarget])).toEqual([]);
  });

  it("fills a missing blockTimestamp from the block, and throws when it cannot", async () => {
    const bare = { ...receipt(), logs: bscReceipt.logs.map(({ blockTimestamp, ...l }) => l) };
    handler = (c) => ({ body: { result: c.method === "eth_blockNumber" ? hex(0x838ee00 + 14) : c.method === "eth_getBlockByNumber" ? { timestamp: "0x6b169b8b" } : bare } });
    const ok = await client().lookup(TX, [bscTarget]);
    expect(ok).toHaveLength(1);
    expect(ok[0]!.blockTime).toEqual(new Date(0x6b169b8b * 1000));
    handler = (c) => ({ body: { result: c.method === "eth_blockNumber" ? hex(0x838ee00 + 14) : c.method === "eth_getBlockByNumber" ? null : bare } });
    await expect(client().lookup(TX, [bscTarget])).rejects.toThrow(/^BEP-20 rpc:/);
  });

  it("a receipt whose logs are not a list fails that URL", async () => {
    handler = (c) => ({ body: { result: c.method === "eth_blockNumber" ? hex(0x838ee00 + 14) : c.path === "/a" ? receipt({ logs: null }) : receipt() } });
    const ok = await rpcLogClient({ spec: CHAINS["BEP-20"], urls: [`${base}/a`, `${base}/b`] }).lookup(TX, [bscTarget]);
    expect(ok).toHaveLength(1);
    handler = (c) => ({ body: { result: c.method === "eth_blockNumber" ? hex(0x838ee00 + 14) : receipt({ logs: null }) } });
    await expect(client().lookup(TX, [bscTarget])).rejects.toThrow(/^BEP-20 rpc:/);
  });

  it("uses the matching target's own confirmations", async () => {
    const strict = { ...bscTarget, address: "0x0000000000000000000000000000000000000001", minConfirmations: 100 };
    serve(receipt(), 0x838ee00 + 14);
    expect(await client().lookup(TX, [strict, bscTarget])).toHaveLength(1);
  });
});
