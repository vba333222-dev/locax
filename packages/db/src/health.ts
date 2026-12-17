import { and, eq, inArray, isNotNull } from "drizzle-orm";
import type { Db } from "./client";
import { WATCHED_STANDARDS } from "./deposits";
import { depositWatchState, networks, settings } from "./schema";

const RUN_KEY = "maintenance_last_run";
const LATE_MS = 10 * 60_000;

/** Called when a maintenance run finished everything, emails included: a run that keeps failing shows up as late. */
export async function markMaintenanceRun(db: Db, now: Date = new Date()): Promise<void> {
  await db.insert(settings).values({ key: RUN_KEY, value: true, updatedAt: now }).onConflictDoUpdate({ target: settings.key, set: { updatedAt: now } });
}

/** Whether the background jobs are keeping up, for the uptime monitor. */
export async function jobHealth(db: Db, now: Date = new Date()): Promise<{ maintenance: "ok" | "late"; deposits: "ok" | "late" }> {
  const fresh = (d: Date | null | undefined) => !!d && now.getTime() - d.getTime() <= LATE_MS;
  const [run] = await db.select({ at: settings.updatedAt }).from(settings).where(eq(settings.key, RUN_KEY));
  const watched = await db
    .select({ at: depositWatchState.lastOkAt })
    .from(networks)
    .leftJoin(depositWatchState, and(eq(depositWatchState.networkId, networks.id), eq(depositWatchState.address, networks.depositAddress)))
    .where(and(eq(networks.enabled, true), isNotNull(networks.depositAddress), inArray(networks.standard, WATCHED_STANDARDS)));
  return { maintenance: fresh(run?.at) ? "ok" : "late", deposits: watched.every((w) => fresh(w.at)) ? "ok" : "late" };
}
