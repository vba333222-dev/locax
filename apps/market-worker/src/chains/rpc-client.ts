import { canonicalTxHash, type ChainTransfer, type WatchTarget } from "@locax/db";
import { addressTopic, parseTransferLogs, TRANSFER_TOPIC, type ChainSpec } from "./logs";

const HEXINT = /^0x[0-9a-fA-F]+$/;

export type ChainClient = {
  fetchSince(target: WatchTarget, state: { since: Date; scannedToBlock: number | null }): Promise<{ items: ChainTransfer[]; scannedToBlock: number }>;
  lookup(txHash: string, targets: WatchTarget[]): Promise<ChainTransfer[]>;
};

const hex = (n: number) => `0x${n.toString(16)}`;

/** Reads USDT Transfer logs over Ethereum-style JSON-RPC. Each call walks `urls` in order; URLs are never logged or put in errors. */
export function rpcLogClient(opts: { spec: ChainSpec; urls: string[]; fetch?: typeof fetch; windowBlocks?: number; maxWindows?: number; timeoutMs?: number }): ChainClient {
  const { spec, urls, fetch: doFetch = fetch, windowBlocks = 1000, maxWindows = 20, timeoutMs = 10_000 } = opts;
  let nextId = 1;

  async function call<T = unknown>(method: string, params: unknown[], check?: (result: unknown) => T): Promise<T> {
    let reason = "no url configured";
    for (const url of urls) {
      try {
        const res = await doFetch(url, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ jsonrpc: "2.0", id: nextId++, method, params }),
          signal: AbortSignal.timeout(timeoutMs),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const j = (await res.json()) as { result?: unknown; error?: { message?: unknown } };
        if (j.error) throw new Error(`${method}: ${String(j.error.message ?? "rpc error")}`);
        if (!("result" in j)) throw new Error("no result");
        return check ? check(j.result) : (j.result as T);
      } catch (e) {
        reason = e instanceof Error && e.name === "TimeoutError" ? "timeout" : e instanceof SyntaxError ? "malformed JSON" : e instanceof Error ? e.message : "failed";
      }
    }
    throw new Error(`${spec.standard} rpc: ${reason}`);
  }

  // a null or garbage head fails that URL; it must never become a persisted scan position
  const head = () =>
    call("eth_blockNumber", [], (r) => {
      const n = typeof r === "string" && HEXINT.test(r) ? Number(r) : NaN;
      if (!Number.isSafeInteger(n) || n <= 0) throw new Error("bad block height");
      return n;
    });

  /** Gives every matching log a `blockTimestamp` (some nodes omit it) from its block; throws rather than let the parser skip a deposit. */
  async function withTimestamps(logs: unknown, targets: Array<{ topic: string }>): Promise<unknown> {
    if (!Array.isArray(logs)) return logs;
    const times = new Map<string, string>();
    const out: unknown[] = [];
    for (const l of logs) {
      const r = l as Record<string, any> | null;
      const topics = r?.topics;
      const ours =
        r && typeof r === "object" && r.removed !== true && !(typeof r.blockTimestamp === "string" && HEXINT.test(r.blockTimestamp)) &&
        typeof r.address === "string" && r.address.toLowerCase() === spec.contract &&
        Array.isArray(topics) && String(topics[0]).toLowerCase() === TRANSFER_TOPIC && targets.some((t) => t.topic === String(topics[2]).toLowerCase());
      if (!ours) { out.push(l); continue; }
      const bn = r.blockNumber;
      if (typeof bn !== "string" || !HEXINT.test(bn)) throw new Error(`${spec.standard} rpc: log without block number or time`);
      if (!times.has(bn)) {
        times.set(bn, await call("eth_getBlockByNumber", [bn, false], (b) => {
          const ts = (b as { timestamp?: unknown } | null)?.timestamp;
          if (typeof ts !== "string" || !HEXINT.test(ts)) throw new Error("block has no timestamp");
          return ts;
        }));
      }
      out.push({ ...r, blockTimestamp: times.get(bn) });
    }
    return out;
  }

  return {
    async fetchSince(target, state) {
      const h = await head();
      const confirmedHead = h - target.minConfirmations + 1;
      let from = state.scannedToBlock !== null ? state.scannedToBlock + 1 : Math.max(0, h - Math.ceil((Date.now() - state.since.getTime()) / spec.blockMs));
      const topic = addressTopic(spec.standard, target.address);
      const items: ChainTransfer[] = [];
      for (let w = 0; w < maxWindows && from <= confirmedHead; w++) {
        const to = Math.min(from + windowBlocks - 1, confirmedHead);
        const logs = await call("eth_getLogs", [{ fromBlock: hex(from), toBlock: hex(to), address: spec.contract, topics: [TRANSFER_TOPIC, null, topic] }]);
        // the range is already bounded by the confirmed head; a log without a block number is dropped anyway
        const ts = [{ address: target.address, topic }];
        items.push(...parseTransferLogs(await withTimestamps(logs, ts), spec, ts).filter((t) => t.blockNumber !== null));
        from = to + 1;
      }
      const scannedToBlock = from - 1;
      if (!Number.isSafeInteger(scannedToBlock) || scannedToBlock < 0) throw new Error(`${spec.standard} rpc: bad scan position`);
      return { items, scannedToBlock };
    },

    async lookup(txHash, targets) {
      const receipt = (await call("eth_getTransactionReceipt", [`0x${canonicalTxHash(txHash)}`])) as { status?: unknown; logs?: unknown } | null;
      if (!receipt || receipt.status !== "0x1") return [];
      const h = await head();
      const ts = targets.map((t) => ({ address: t.address, topic: addressTopic(spec.standard, t.address) }));
      const parsed = parseTransferLogs(await withTimestamps(receipt.logs, ts), spec, ts);
      // each log must satisfy the confirmations of the target it paid (the strictest one if an address is listed twice)
      return parsed.filter((t) => {
        if (t.blockNumber === null) return false;
        const need = Math.max(...targets.filter((x) => x.address === t.toAddress).map((x) => x.minConfirmations));
        return h - t.blockNumber + 1 >= need;
      });
    },
  };
}
