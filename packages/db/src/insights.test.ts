import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing";
import type { Db } from "./client";
import { ensureCustomer } from "./balance";
import { busyHeatmap, growthSeries, orderOutcomes, orderSize, returningCustomers } from "./insights";
import { customers, networks, orders } from "./schema";
import { seed } from "./seed";

let db: Db;
let close: () => Promise<void>;
let n = 0;
// WITA days 2026-12-01..2026-12-03
const range = { fromDay: "2026-12-01", toDay: "2026-12-03" };

async function order(o: { status?: string; method?: string; payout?: string; usdt?: string; created?: string; completed?: string | null; customerId?: string | null }) {
  n++;
  const created = new Date(o.created ?? "2026-12-02T02:00:00Z");
  await db.insert(orders).values({
    reference: `LXI${String(n).padStart(7, "0")}`, status: (o.status ?? "COMPLETED") as "COMPLETED", networkId: "trc20", payoutMethod: o.method ?? "bank",
    usdtAmount: o.usdt ?? "100", usdtToSend: o.usdt ?? "100", rateIdr: "16000", rateSource: "t", rateBasis: "bid", rateTransport: "ws", rateAgeMs: 1,
    grossIdr: "0", serviceFeeIdr: "0", networkFeeIdr: "0", courierFeeIdr: "0", payoutIdr: o.payout ?? "1580000", feeMode: "DEDUCT_PERCENT",
    quoteSnapshot: {}, quoteExpiresAt: created, depositAddress: "T", depositReceivedUsdt: o.usdt ?? "100", customerName: "x", customerContact: "x",
    customerId: o.customerId ?? null, createdAt: created, updatedAt: created,
    completedAt: o.completed === null ? null : new Date(o.completed ?? (o.status && o.status !== "COMPLETED" ? created.toISOString() : "2026-12-02T03:00:00Z")),
  });
}

beforeAll(async () => {
  ({ db, close } = await createTestDb());
  await seed(db);
  await db.update(networks).set({ enabled: true }).where(eq(networks.id, "trc20"));
});
afterAll(() => close());
beforeEach(async () => {
  await db.delete(orders);
  await db.delete(customers);
});

describe("growthSeries", () => {
  it("buckets completed orders by WITA day and fills empty days with zero", async () => {
    await order({ completed: "2026-11-30T16:00:00Z" }); // 00:00 WITA Dec 1
    await order({ completed: "2026-12-02T15:59:59Z", payout: "790000", usdt: "50" }); // 23:59 WITA Dec 2
    await order({ completed: "2026-11-30T15:59:59Z" }); // Nov 30 WITA: outside
    await order({ status: "EXPIRED", completed: null });
    const s = await growthSeries(db, { ...range, bucket: "day" });
    expect(s.map((p) => p.bucket)).toEqual(["2026-12-01", "2026-12-02", "2026-12-03"]);
    expect(s[0]).toEqual({ bucket: "2026-12-01", orders: 1, volumeIdr: "1580000", usdt: "100", profitIdr: "20000" });
    expect(s[1]).toMatchObject({ orders: 1, volumeIdr: "790000", profitIdr: "10000" });
    expect(s[2]).toEqual({ bucket: "2026-12-03", orders: 0, volumeIdr: "0", usdt: "0", profitIdr: "0" });
  });

  it("buckets by ISO week (Monday) for long ranges", async () => {
    await order({ completed: "2026-12-02T03:00:00Z" }); // Wed Dec 2 -> week of Mon Nov 30
    await order({ completed: "2026-12-07T03:00:00Z" }); // Mon Dec 7
    const s = await growthSeries(db, { fromDay: "2026-11-30", toDay: "2026-12-13", bucket: "week" });
    expect(s.map((p) => [p.bucket, p.orders])).toEqual([["2026-11-30", 1], ["2026-12-07", 1]]);
  });
});

describe("busyHeatmap", () => {
  it("counts orders created per WITA weekday (Monday first) and hour, completed or not", async () => {
    await order({ created: "2026-12-02T11:30:00Z" }); // Wed 19:30 WITA
    await order({ created: "2026-12-02T11:59:00Z", status: "EXPIRED", completed: null }); // Wed 19:59
    await order({ created: "2026-11-30T16:10:00Z", status: "CANCELLED", completed: null }); // Tue Dec 1 00:10 WITA
    const h = await busyHeatmap(db, range);
    expect(h).toHaveLength(7);
    expect(h[2]![19]).toBe(2);
    expect(h[1]![0]).toBe(1);
    expect(h.flat().reduce((a, b) => a + b, 0)).toBe(3);
  });
});

describe("orderOutcomes", () => {
  it("groups the period's orders by how they ended", async () => {
    for (const s of ["COMPLETED", "COMPLETED", "EXPIRED", "CANCELLED", "REFUNDED", "REJECTED", "UNDER_REVIEW", "PENDING_DEPOSIT"]) await order({ status: s, completed: s === "COMPLETED" ? undefined : null });
    expect(await orderOutcomes(db, range)).toEqual({ total: 8, completed: 2, inProgress: 2, expired: 1, cancelled: 1, rejected: 2 });
  });
});

describe("orderSize", () => {
  it("averages and takes the median payout of completed orders", async () => {
    for (const p of ["100000", "200000", "900000"]) await order({ payout: p });
    expect(await orderSize(db, range)).toEqual({ orders: 3, averageIdr: "400000", medianIdr: "200000" });
  });
  it("is zero without orders", async () => {
    expect(await orderSize(db, range)).toEqual({ orders: 0, averageIdr: "0", medianIdr: "0" });
  });
});

describe("returningCustomers", () => {
  it("counts accounts with two or more completed orders", async () => {
    const a = await ensureCustomer(db, "u1", "a@x.co");
    const b = await ensureCustomer(db, "u2", "b@x.co");
    await order({ customerId: a.id });
    await order({ customerId: a.id });
    await order({ customerId: b.id });
    await order({ customerId: b.id, status: "EXPIRED", completed: null });
    expect(await returningCustomers(db)).toEqual({ accounts: 2, returning: 1 });
  });
});
