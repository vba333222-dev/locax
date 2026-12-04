import { getSetting, type Db } from "@locax/db";
import type { Aggregator, AggregatorConfig, Logger } from "@locax/market-data";

/**
 * Applies the admin-managed `rate_config` setting to the running aggregator. The database is the source of truth
 * when a row exists; with no row the environment defaults apply. A failed read keeps the last good config (the
 * worker never stops serving, and never falls back to something looser).
 */
export function startConfigSync(opts: { aggregator: Aggregator; db: Db; envDefaults: AggregatorConfig; log: Logger; intervalMs?: number }): { stop: () => void; syncOnce: () => Promise<void> } {
  const { aggregator, db, envDefaults, log } = opts;
  let last = JSON.stringify(aggregator.config());

  const syncOnce = async () => {
    try {
      const s = await getSetting(db, "rate_config");
      const next: AggregatorConfig = s ? { ...envDefaults, priority: s.priority, mode: s.mode, basis: s.basis, staleMs: s.staleMs, sanityBandPct: s.sanityBandPct, discrepancyAction: s.discrepancyAction } : envDefaults;
      const key = JSON.stringify(next);
      if (key === last) return;
      aggregator.setConfig(next);
      last = key;
      log.info("rate config applied", { source: s ? "database" : "environment", basis: next.basis, mode: next.mode.type, priority: next.priority.join(">") });
    } catch (e) {
      log.warn("rate config sync failed, keeping last config", { error: e instanceof Error ? e.message : String(e) });
    }
  };

  void syncOnce();
  const t = setInterval(() => void syncOnce(), opts.intervalMs ?? 10_000);
  return { stop: () => clearInterval(t), syncOnce };
}
