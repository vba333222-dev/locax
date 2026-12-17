import { sql } from "drizzle-orm";
import { jobHealth } from "@locax/db";
import { WORKER_URL } from "@/lib/rate-server";
import { getDb } from "@/lib/server/app";
import { json } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/**
 * Liveness/readiness for the load balancer; with ?all, 503 when anything customers depend on is not working (for the uptime monitor).
 * Coarse on purpose: no versions, hosts or error text.
 */
export async function GET(req: Request) {
  const live = process.env.RATE_MODE === "live";
  const db = getDb();
  let dbOk: boolean | null = null;
  if (db) dbOk = await Promise.race([db.execute(sql`select 1`).then(() => true, () => false), new Promise<boolean>((r) => setTimeout(() => r(false), 2000))]);
  let rate: "ok" | "degraded" | "unavailable" | null = null;
  if (live) {
    try {
      const r = await fetch(`${WORKER_URL}/v1/rate`, { signal: AbortSignal.timeout(2000), cache: "no-store" });
      rate = r.ok ? (await r.json()).status : "unavailable";
    } catch {
      rate = "unavailable";
    }
  }
  // late = customers can still order, but emails or incoming payments are not being handled: the monitor alerts on it
  const jobs = db && dbOk ? await jobHealth(db).catch(() => null) : null;
  // Ready = can serve pages. A missing price is not a web outage (quotes are paused), but a dead database is.
  const ok = dbOk !== false;
  const all = ok && rate !== "unavailable" && jobs?.maintenance === "ok" && jobs.deposits === "ok";
  return json({ ok, db: dbOk, rate, jobs }, (new URL(req.url).searchParams.has("all") ? all : ok) ? 200 : 503);
}
