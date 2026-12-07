import { listWatchStates, networks, type Db } from "@locax/db";
import { monitoringDown, WATCHED_STANDARDS } from "./monitoring";

/** Whether deposit monitoring is down for any network that can take orders; `labels` are display names. */
export async function depositMonitoring(db: Db, now = new Date()) {
  const [nets, states] = await Promise.all([db.select({ id: networks.id, label: networks.label, standard: networks.standard, enabled: networks.enabled, depositAddress: networks.depositAddress }).from(networks), listWatchStates(db)]);
  const live = nets.filter((n) => n.enabled && n.depositAddress && WATCHED_STANDARDS.includes(n.standard));
  const r = monitoringDown(states, live.map((n) => n.id), now);
  return { ...r, labels: r.networks.map((id) => live.find((n) => n.id === id)?.label ?? id) };
}
