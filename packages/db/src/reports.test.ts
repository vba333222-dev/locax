import { createHash } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing";
import type { Db } from "./client";
import { addCashEntry } from "./finance";
import { canonicalJson, createFinanceReport, getFinanceReport, listFinanceReports } from "./reports";
import { auditLog, cashEntries, financeReports, networks, orders } from "./schema";
import { seed } from "./seed";

let db: Db;
let close: () => Promise<void>;
const err = (p: Promise<unknown>) => p.then(() => "ok", (e) => (e as { code?: string }).code ?? (e as Error).message);
const period = { fromDay: "2026-12-01", toDay: "2026-12-31", range: { from: new Date("2026-11-30T16:00:00Z"), to: new Date("2026-12-31T16:00:00Z") } };
const now = new Date("2026-12-06T04:00:00Z");

async function order(ref: string, at = "2026-12-05T03:00:00Z") {
  await db.insert(orders).values({
    reference: ref, status: "COMPLETED", networkId: "trc20", payoutMethod: "bank", usdtAmount: "100", usdtToSend: "100", rateIdr: "16000",
    rateSource: "t", rateBasis: "bid", rateTransport: "ws", rateAgeMs: 1, grossIdr: "0", serviceFeeIdr: "0", networkFeeIdr: "0", courierFeeIdr: "0",
    payoutIdr: "1580000", feeMode: "DEDUCT_PERCENT", quoteSnapshot: {}, quoteExpiresAt: new Date(), depositAddress: "T", depositReceivedUsdt: "100",
    depositRateIdr: "16100", customerName: "x", customerContact: "x", completedAt: new Date(at), updatedAt: new Date(at),
  });
}

beforeAll(async () => {
  ({ db, close } = await createTestDb());
  await seed(db);
  await db.update(networks).set({ enabled: true }).where(eq(networks.id, "trc20"));
});
afterAll(() => close());
beforeEach(async () => {
  for (const t of [auditLog, financeReports, cashEntries, orders]) await db.delete(t);
});

describe("canonicalJson", () => {
  it("sorts keys at every depth and keeps array order", () => {
    expect(canonicalJson({ b: 1, a: { d: [2, 1], c: "x" } })).toBe('{"a":{"c":"x","d":[2,1]},"b":1}');
  });
});

describe("finance reports", () => {
  it("number by WITA month, never twice, even when created together", async () => {
    expect((await createFinanceReport(db, period, "owner@x", now)).number).toBe("LXF-2026-12-0001");
    const two = await Promise.all([createFinanceReport(db, period, "owner@x", now), createFinanceReport(db, period, "fin@x", now)]);
    expect(two.map((r) => r.number).sort()).toEqual(["LXF-2026-12-0002", "LXF-2026-12-0003"]);
    // 2026-12-31T16:30Z is already January 1st in WITA
    expect((await createFinanceReport(db, period, "owner@x", new Date("2026-12-31T16:30:00Z"))).number).toBe("LXF-2027-01-0001");
  });

  it("freeze the figures with a fingerprint that later entries cannot move", async () => {
    await order("LXAAAA1");
    await addCashEntry(db, { occurredOn: "2026-12-03", direction: "out", category: "operational", amountIdr: "300000", note: "Rent" }, "owner@x");
    const { number, sha256 } = await createFinanceReport(db, period, "owner@x", now);
    const r = (await getFinanceReport(db, number))!;
    expect(r).toMatchObject({ number, fromDay: "2026-12-01", toDay: "2026-12-31", sha256, intact: true, createdBy: "owner@x" });
    expect(sha256).toBe(createHash("sha256").update(canonicalJson(r.payload)).digest("hex"));
    expect(r.payload).toMatchObject({ number, generatedBy: "owner@x", version: 1, summary: { profitIdr: "30000", netProfitIdr: "-270000" } });
    expect(r.payload.orders.map((o) => o.reference)).toEqual(["LXAAAA1"]);
    expect(r.payload.cash.map((c) => c.note)).toEqual(["Rent"]);

    await addCashEntry(db, { occurredOn: "2026-12-02", direction: "out", category: "salary", amountIdr: "5000", note: "Late" }, "owner@x");
    const again = (await getFinanceReport(db, number))!;
    expect(again.sha256).toBe(sha256);
    expect(again.payload.cash).toHaveLength(1);
    expect(again.intact).toBe(true);
    expect((await db.select().from(auditLog)).map((a) => a.action)).toContain("report.create");
    expect((await listFinanceReports(db, { limit: 10 }))[0]).toMatchObject({ number, sha256 });
  });

  it("shows when an archived payload was altered behind its back", async () => {
    const { number } = await createFinanceReport(db, period, "owner@x", now);
    await db.execute(sql`update finance_reports set payload = replace(payload, '"generatedBy":"owner@x"', '"generatedBy":"someone"')`);
    expect((await getFinanceReport(db, number))!.intact).toBe(false);
  });

  it("refuses an oversized period and unknown numbers", async () => {
    await order("LXAAAA1");
    await order("LXAAAA2");
    expect(await err(createFinanceReport(db, period, "owner@x", now, { maxRows: 1 }))).toBe("TOO_LARGE");
    expect(await db.select().from(financeReports)).toHaveLength(0);
    expect(await getFinanceReport(db, "LXF-2026-12-9999")).toBeNull();
  });
});
