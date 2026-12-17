import { createDb, parseKey, snapshotRate, type Db, type OrderDeps, type RateInput } from "@locax/db";
import { WORKER_URL } from "@/lib/rate-server";

type Holder = { db: Db; close: () => Promise<void> };
const g = globalThis as unknown as { __locaxDb?: Holder };

export class NotConfiguredError extends Error {}

/** One pool per server process (survives dev hot reloads). Returns null when no database is configured. */
export function getDb(): Db | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  g.__locaxDb ??= createDb(url);
  return g.__locaxDb.db;
}

async function getRate(): Promise<RateInput> {
  const res = await fetch(`${WORKER_URL}/v1/rate`, { signal: AbortSignal.timeout(2000), cache: "no-store" });
  if (!res.ok) throw new Error(`worker ${res.status}`);
  return (await res.json()) as RateInput;
}

/** The live market rate to lock for the books, or null when the feed is down or stale (never throws). */
export async function liveRate(): Promise<string | null> {
  return snapshotRate(await getRate().catch(() => null));
}

export function orderDeps(): OrderDeps {
  return {
    getRate,
    // Hard switch: real-money orders also need this env flag, not just the database setting.
    ordersHardEnabled: process.env.ORDERS_ENABLED === "true" && process.env.RATE_MODE === "live",
    encryptionKey: parseKey(process.env.DATA_ENCRYPTION_KEY),
    maxUnpaidPerContact: Number(process.env.ORDERS_MAX_UNPAID_PER_CONTACT ?? 10),
  };
}
