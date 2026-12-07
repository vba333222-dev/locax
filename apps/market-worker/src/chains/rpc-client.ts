import { canonicalTxHash, type ChainTransfer, type WatchTarget } from "@locax/db";
import { addressTopic, parseTransferLogs, TRANSFER_TOPIC, type ChainSpec } from "./logs";

export type ChainClient = {
  fetchSince(target: WatchTarget, state: { since: Date; scannedToBlock: number | null }): Promise<{ items: ChainTransfer[]; scannedToBlock: number }>;
  lookup(txHash: string, targets: WatchTarget[]): Promise<ChainTransfer[]>;
};

const hex = (n: number) => `0x${n.toString(16)}`;

/** Reads USDT Transfer logs over Ethereum-style JSON-RPC. Each call walks `urls` in order; URLs are never logged or put in errors. */
export function rpcLogClient(opts: { spec: ChainSpec; urls: string[]; fetch?: typeof fetch; windowBlocks?: number; maxWindows?: number; timeoutMs?: number }): ChainClient {
  const { spec, urls, fetch: doFetch = fetch, windowBlocks = 1000, maxWindows = 20, timeoutMs = 10_000 } = opts;
  let nextId = 1;

  async function call(method: string, params: unknown[]): Promise<unknown> {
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
        return j.result;
      } catch (e) {
        reason = e instanceof Error && e.name === "TimeoutError" ? "timeout" : e instanceof SyntaxError ? "malformed JSON" : e instanceof Error ? e.message : "failed";
      }
    }
    throw new Error(`${spec.standard} rpc: ${reason}`);
  }

  const head = async () => Number(await call("eth_blockNumber", []));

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
        items.push(...parseTransferLogs(logs, spec, [{ address: target.address, topic }]).filter((t) => t.blockNumber !== null));
        from = to + 1;
      }
      return { items, scannedToBlock: from - 1 };
    },

    async lookup(txHash, targets) {
      const receipt = (await call("eth_getTransactionReceipt", [`0x${canonicalTxHash(txHash)}`])) as { status?: unknown; logs?: unknown } | null;
      if (!receipt || receipt.status !== "0x1") return [];
      const h = await head();
      const parsed = parseTransferLogs(receipt.logs, spec, targets.map((t) => ({ address: t.address, topic: addressTopic(spec.standard, t.address) })));
      // each log must satisfy the confirmations of the target it paid (the strictest one if an address is listed twice)
      return parsed.filter((t) => {
        if (t.blockNumber === null) return false;
        const need = Math.max(...targets.filter((x) => x.address === t.toAddress).map((x) => x.minConfirmations));
        return h - t.blockNumber + 1 >= need;
      });
    },
  };
}
