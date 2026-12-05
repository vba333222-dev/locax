import { and, eq, gte, isNotNull, lt, sql } from "drizzle-orm";
import type { Db } from "./client";
import { profitSql, usdtSql } from "./finance";
import { orders } from "./schema";

/**
 * Read-only figures for the dashboard charts. Days and hours are WITA (UTC+8, no DST).
 * Volume = IDR paid out on COMPLETED orders by completion day; demand (heatmap, outcomes) = orders by creation time.
 */
export type DayRange = { fromDay: string; toDay: string };
export type GrowthPoint = { bucket: string; orders: number; volumeIdr: string; usdt: string; profitIdr: string };

// inlined, not bound: GROUP BY must see the very same expression text (both are constants from this file)
const TZ = sql.raw("'Asia/Makassar'");
const DAY = 86_400_000;
const startOf = (day: string) => new Date(Date.parse(`${day}T00:00:00Z`) - 8 * 3600_000);
const bounds = (r: DayRange) => ({ from: startOf(r.fromDay), to: new Date(startOf(r.toDay).getTime() + DAY) });
const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
const monday = (day: string) => addDays(day, -((new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7));
const sumText = (e: ReturnType<typeof sql>) => sql<string>`trim_scale(coalesce(sum(${e}), 0))::text`.mapWith(String);

export async function growthSeries(db: Db, q: DayRange & { bucket: "day" | "week" }): Promise<GrowthPoint[]> {
  const { from, to } = bounds(q);
  const unit = sql.raw(q.bucket === "week" ? "'week'" : "'day'");
  const bucket = sql<string>`to_char(date_trunc(${unit}, ${orders.completedAt} at time zone ${TZ}), 'YYYY-MM-DD')`;
  const rows = await db
    .select({ bucket, orders: sql<number>`count(*)::int`.mapWith(Number), volumeIdr: sumText(sql`${orders.payoutIdr}`), usdt: sumText(usdtSql), profitIdr: sumText(profitSql) })
    .from(orders)
    .where(and(eq(orders.status, "COMPLETED"), gte(orders.completedAt, from), lt(orders.completedAt, to)))
    .groupBy(bucket);
  const by = new Map(rows.map((r) => [r.bucket, r]));
  const out: GrowthPoint[] = [];
  const step = q.bucket === "day" ? 1 : 7;
  for (let d = q.bucket === "day" ? q.fromDay : monday(q.fromDay); d <= q.toDay; d = addDays(d, step)) {
    const r = by.get(d);
    out.push(r ? { bucket: d, orders: r.orders, volumeIdr: r.volumeIdr, usdt: r.usdt, profitIdr: r.profitIdr } : { bucket: d, orders: 0, volumeIdr: "0", usdt: "0", profitIdr: "0" });
  }
  return out;
}

/** Orders created per weekday (0 = Monday) and hour (0-23), WITA. */
export async function busyHeatmap(db: Db, r: DayRange): Promise<number[][]> {
  const { from, to } = bounds(r);
  const local = sql`${orders.createdAt} at time zone ${TZ}`;
  const dow = sql<number>`((extract(isodow from ${local}))::int - 1)`.mapWith(Number);
  const hour = sql<number>`(extract(hour from ${local}))::int`.mapWith(Number);
  const rows = await db.select({ dow, hour, n: sql<number>`count(*)::int`.mapWith(Number) }).from(orders).where(and(gte(orders.createdAt, from), lt(orders.createdAt, to))).groupBy(dow, hour);
  const grid = Array.from({ length: 7 }, () => Array<number>(24).fill(0));
  for (const x of rows) grid[x.dow]![x.hour] = x.n;
  return grid;
}

export type Outcomes = { total: number; completed: number; inProgress: number; expired: number; cancelled: number; rejected: number };
/** How the orders created in the period ended (or where they stand). */
export async function orderOutcomes(db: Db, r: DayRange): Promise<Outcomes> {
  const { from, to } = bounds(r);
  const rows = await db.select({ status: orders.status, n: sql<number>`count(*)::int`.mapWith(Number) }).from(orders).where(and(gte(orders.createdAt, from), lt(orders.createdAt, to))).groupBy(orders.status);
  const o: Outcomes = { total: 0, completed: 0, inProgress: 0, expired: 0, cancelled: 0, rejected: 0 };
  for (const { status, n } of rows) {
    o.total += n;
    if (status === "COMPLETED") o.completed += n;
    else if (status === "EXPIRED") o.expired += n;
    else if (status === "CANCELLED") o.cancelled += n;
    else if (status === "REJECTED" || status === "REFUNDED") o.rejected += n;
    else o.inProgress += n;
  }
  return o;
}

/** Average and median payout of the period's completed orders (whole rupiah). */
export async function orderSize(db: Db, r: DayRange): Promise<{ orders: number; averageIdr: string; medianIdr: string }> {
  const { from, to } = bounds(r);
  const [x] = await db
    .select({
      orders: sql<number>`count(*)::int`.mapWith(Number),
      averageIdr: sql<string>`coalesce(round(avg(${orders.payoutIdr})), 0)::text`.mapWith(String),
      medianIdr: sql<string>`coalesce(round(percentile_cont(0.5) within group (order by ${orders.payoutIdr})::numeric), 0)::text`.mapWith(String),
    })
    .from(orders)
    .where(and(eq(orders.status, "COMPLETED"), gte(orders.completedAt, from), lt(orders.completedAt, to)));
  return x!;
}

/** Accounts with at least one completed order, and those with two or more (guests cannot be recognised). */
export async function returningCustomers(db: Db): Promise<{ accounts: number; returning: number }> {
  const per = db
    .select({ c: orders.customerId, n: sql<number>`count(*)::int`.as("n") })
    .from(orders)
    .where(and(eq(orders.status, "COMPLETED"), isNotNull(orders.customerId)))
    .groupBy(orders.customerId)
    .as("per");
  const [x] = await db.select({ accounts: sql<number>`count(*)::int`.mapWith(Number), returning: sql<number>`count(*) filter (where ${per.n} >= 2)::int`.mapWith(Number) }).from(per);
  return x!;
}

