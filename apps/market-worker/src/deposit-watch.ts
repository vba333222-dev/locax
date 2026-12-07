import { canonicalTxHash, getWatchState, latestBlockTime, saveIncomingTransfers, setWatchState, watchTargets, type ChainTransfer, type Db, type WatchTarget } from "@locax/db";
import type { Logger } from "@locax/market-data";
import type { ChainClient } from "./chains/rpc-client";

type Standard = "TRC-20" | "BEP-20";
const STANDARDS: Standard[] = ["TRC-20", "BEP-20"];
const OVERLAP_MS = 10 * 60_000;
const message = (e: unknown) => (e instanceof Error ? e.message : "failed");

export function startDepositWatch(opts: { db: Db; log: Logger; clients: Record<Standard, ChainClient>; intervalMs: number; lookbackMs: number; now?: () => Date }) {
  const { db, log, clients, intervalMs, lookbackMs } = opts;
  const now = opts.now ?? (() => new Date());
  let running = false;

  async function scan(target: WatchTarget): Promise<void> {
    const at = now();
    try {
      const floor = at.getTime() - lookbackMs;
      const state = await getWatchState(db, target.networkId, target.address);
      // with a cursor, since is only the lookback floor: a transfer stored by a hash lookup can be newer than the cursor, and clamping to it would skip unread blocks
      const newest = state?.scannedToBlock == null ? await latestBlockTime(db, target.networkId, target.address) : null;
      const since = new Date(newest ? Math.max(newest.getTime() - OVERLAP_MS, floor) : floor);
      const { items, scannedToBlock } = await clients[target.standard as Standard].fetchSince(target, { since, scannedToBlock: state?.scannedToBlock ?? null });
      await saveIncomingTransfers(db, target.networkId, items);
      await setWatchState(db, target.networkId, target.address, { state: "watching", lastOkAt: at, lastError: null, scannedToBlock });
    } catch (e) {
      log.warn("deposit watch: read failed", { networkId: target.networkId, error: message(e) });
      await setWatchState(db, target.networkId, target.address, { state: "error", lastError: message(e) }).catch(() => {});
    }
  }

  async function tickOnce(): Promise<void> {
    if (running) return;
    running = true;
    try {
      for (const t of await watchTargets(db, now())) if (STANDARDS.includes(t.standard as Standard)) await scan(t);
    } catch (e) {
      log.warn("deposit watch: tick failed", { error: message(e) });
    } finally {
      running = false;
    }
  }

  async function lookup(txHash: string): Promise<{ stored: number; found: number }> {
    const hash = canonicalTxHash(txHash);
    const targets = await watchTargets(db, now());
    let stored = 0;
    let found = 0;
    const errors: string[] = [];
    for (const standard of STANDARDS) {
      const mine = targets.filter((t) => t.standard === standard);
      if (!mine.length) continue;
      let items: ChainTransfer[];
      try {
        items = await clients[standard].lookup(hash, mine);
      } catch (e) {
        errors.push(message(e));
        continue;
      }
      found += items.length;
      for (const target of mine) {
        const own = items.filter((i) => i.toAddress === target.address || i.toAddress.toLowerCase() === target.address.toLowerCase());
        stored += await saveIncomingTransfers(db, target.networkId, own);
      }
    }
    if (errors.length && !found) throw new Error(errors.join("; "));
    return { stored, found };
  }

  // the caller runs the first tickOnce(); tests drive ticks themselves
  const timer = setInterval(() => void tickOnce(), intervalMs);
  return { stop: () => clearInterval(timer), tickOnce, lookup };
}
