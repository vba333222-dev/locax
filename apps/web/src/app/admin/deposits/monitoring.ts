export const STALE_MS = 5 * 60_000;
/** Standards the market-worker watches for deposits; anything else cannot take orders. */
export const WATCHED_STANDARDS = ["TRC-20", "BEP-20"];

type State = { networkId: string; state: string; lastOkAt: Date | null };

/** Watch rows for addresses still watched: a replaced address's row stops updating and would otherwise read "down" forever. */
export function currentStates<S extends { networkId: string; address: string }>(states: S[], targets: Array<{ networkId: string; address: string }>): S[] {
  const keep = new Set(targets.map((t) => `${t.networkId}\n${t.address}`));
  return states.filter((s) => keep.has(`${s.networkId}\n${s.address}`));
}

/** A network is down when any of its watch rows errored or went quiet for 5 minutes, or it has no row yet. `since` is the oldest last success among the down ones. */
export function monitoringDown(states: State[], enabledNetworkIds: string[], now: Date): { down: boolean; since: Date | null; networks: string[] } {
  const networks: string[] = [];
  let since: Date | null = null;
  for (const id of enabledNetworkIds) {
    const rows = states.filter((s) => s.networkId === id);
    const bad = rows.length === 0 ? [] : rows.filter((s) => s.state === "error" || !s.lastOkAt || now.getTime() - s.lastOkAt.getTime() > STALE_MS);
    if (rows.length > 0 && bad.length === 0) continue;
    networks.push(id);
    for (const s of bad) if (s.lastOkAt && (!since || s.lastOkAt < since)) since = s.lastOkAt;
  }
  return { down: networks.length > 0, since, networks };
}
