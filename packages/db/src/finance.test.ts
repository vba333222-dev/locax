import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createTestDb } from "./testing";
import type { Db } from "./client";
import { adjustBalance, ensureCustomer } from "./balance";
import { addCashEntry, financeOrders, financeSummary, listCashEntries, voidCashEntry } from "./finance";
import { auditLog, balanceEntries, cashEntries, customers, networks, orderEvents, orders, settings } from "./schema";
import { seed } from "./seed";

let db: Db;
let close: () => Promise<void>;
const err = (p: Promise<unknown>) => p.then(() => "ok", (e) => (e as { code?: string }).code ?? (e as Error).message);
// WITA day 2026-12-05 = [2026-12-04T16:00Z, 2026-12-05T16:00Z)
const day = { from: new Date("2026-12-04T16:00:00Z"), to: new Date("2026-12-05T16:00:00Z") };
let n = 0;

type O = { method: string; usdt: string; rate: string; payout: string; dep?: string; done?: string; used?: string; at?: string; status?: "COMPLETED" | "REFUNDED"; spread?: string; service?: string; network?: string; promo?: string; courier?: string };
async function order(o: O) {
  n++;
  await db.insert(orders).values({
    reference: `REF${n}`.padEnd(10, "X"),
    status: o.status ?? "COMPLETED",
    networkId: "trc20",
    payoutMethod: o.method,
    usdtAmount: o.usdt,
    usdtToSend: o.usdt,
    rateIdr: o.rate,
    rateSource: "t",
    rateBasis: "bid",
    rateTransport: "ws",
    rateAgeMs: 1,
    grossIdr: "0",
    spreadIdr: o.spread ?? "0",
    serviceFeeIdr: o.service ?? "0",
    networkFeeIdr: o.network ?? "0",
    promoIdr: o.promo ?? "0",
    courierFeeIdr: o.courier ?? "0",
    payoutIdr: o.payout,
    balanceUsedIdr: o.used ?? "0",
    feeMode: "DEDUCT_PERCENT",
    quoteSnapshot: {},
    quoteExpiresAt: new Date(),
    depositAddress: "T",
    depositReceivedUsdt: o.usdt,
    depositRateIdr: o.dep ?? null,
    completeRateIdr: o.done ?? null,
    customerName: "x",
    customerContact: "x",
    completedAt: o.status === "REFUNDED" ? null : new Date(o.at ?? "2026-12-05T03:00:00Z"),
    updatedAt: new Date(o.at ?? "2026-12-05T03:00:00Z"),
  });
}

beforeAll(async () => {
  ({ db, close } = await createTestDb());
});
afterAll(() => close());
beforeEach(async () => {
  for (const t of [auditLog, cashEntries, balanceEntries, orderEvents, orders, customers, settings]) await db.delete(t);
  await seed(db);
  await db.update(networks).set({ enabled: true }).where(eq(networks.id, "trc20"));
});

describe("order profit", () => {
  it("values the USDT at the deposit rate, splits margin and rate difference, shows rate risk apart", async () => {
    await order({ method: "bank", usdt: "100", rate: "16000", dep: "16100", done: "16050", payout: "1580000", spread: "11200", service: "8800" });
    const [r] = await financeOrders(db, day, { limit: 50, offset: 0 });
    expect(r).toMatchObject({ payoutMethod: "bank", costIdr: "1580000", profitIdr: "30000", rateRiskIdr: "-5000", estimate: false });
    const s = await financeSummary(db, day);
    expect(s).toMatchObject({ orders: 1, usdt: "100", marginIdr: "20000", rateDiffIdr: "10000", profitIdr: "30000", rateRiskIdr: "-5000", rateRiskOrders: 1, spreadIdr: "11200", serviceIdr: "8800", estimateOrders: 0 });
  });

  it("falls back to the quote rate (estimate) and leaves rate risk empty without snapshots", async () => {
    await order({ method: "cash", usdt: "50", rate: "16000", payout: "790000" });
    const [r] = await financeOrders(db, day, { limit: 50, offset: 0 });
    expect(r).toMatchObject({ profitIdr: "10000", rateRiskIdr: null, estimate: true });
    expect((await financeSummary(db, day)).estimateOrders).toBe(1);
  });

  it("does not count balance the customer used as a cost again", async () => {
    await order({ method: "ewallet", usdt: "50", rate: "16000", dep: "16400", payout: "820000", used: "20000" });
    const [r] = await financeOrders(db, day, { limit: 50, offset: 0 });
    expect(r).toMatchObject({ costIdr: "800000", profitIdr: "20000" });
  });

  it("leaves the courier fee out: the customer pays the courier", async () => {
    await order({ method: "cash", usdt: "100", rate: "16000", dep: "16000", payout: "1570000", courier: "25000" });
    const [r] = await financeOrders(db, day, { limit: 50, offset: 0 });
    expect(r).toMatchObject({ costIdr: "1570000", profitIdr: "30000" });
  });

  it("rounds each order half-up to a whole rupiah", async () => {
    await order({ method: "bank", usdt: "0.00005", rate: "16000", dep: "16000", payout: "1" }); // 0.8 - 1
    await order({ method: "bank", usdt: "0.0001", rate: "16000", dep: "16000", payout: "1" }); // 1.6 - 1
    const rows = await financeOrders(db, day, { limit: 50, offset: 0 });
    expect(rows.map((r) => r.profitIdr).sort()).toEqual(["0", "1"]);
  });

  it("uses WITA days and only COMPLETED orders; every method appears", async () => {
    await order({ method: "bank", usdt: "1", rate: "16000", payout: "15000", at: "2026-12-04T16:00:00Z" });
    await order({ method: "bank", usdt: "1", rate: "16000", payout: "15000", at: "2026-12-04T15:59:59Z" });
    await order({ method: "cash", usdt: "1", rate: "16000", payout: "15000", status: "REFUNDED" });
    const s = await financeSummary(db, day);
    expect(s.orders).toBe(1);
    expect(s.closedOther).toBe(1);
    expect(s.byMethod.bank).toEqual({ orders: 1, usdt: "1", payoutIdr: "15000", profitIdr: "1000" });
    expect(s.byMethod.atm).toEqual({ orders: 0, usdt: "0", payoutIdr: "0", profitIdr: "0" });
    expect(Object.keys(s.byMethod).sort()).toEqual(["atm", "bank", "cash", "ewallet"]);
  });
});

describe("cash book", () => {
  it("nets cash in (without capital), cash out and balance adjustments into net profit", async () => {
    await order({ method: "bank", usdt: "100", rate: "16000", dep: "16100", payout: "1580000" }); // profit 30000
    await addCashEntry(db, { occurredOn: "2026-12-05", direction: "out", category: "operational", amountIdr: "300000", note: "Sewa" }, "owner@x");
    await addCashEntry(db, { occurredOn: "2026-12-05", direction: "in", category: "capital", amountIdr: "1000000", note: "Modal" }, "owner@x");
    await addCashEntry(db, { occurredOn: "2026-12-05", direction: "in", category: "other_income", amountIdr: "50000", note: "Lain" }, "owner@x");
    await addCashEntry(db, { occurredOn: "2026-12-06", direction: "out", category: "salary", amountIdr: "999", note: "Besok" }, "owner@x");
    const c = await ensureCustomer(db, "u1", "a@b.c");
    await adjustBalance(db, c.id, "10000", "goodwill", "owner@x");
    await db.update(balanceEntries).set({ createdAt: new Date("2026-12-05T02:00:00Z") });
    const s = await financeSummary(db, day);
    expect(s).toMatchObject({ cashInIdr: "50000", capitalIdr: "1000000", cashOutIdr: "300000", correctionsIdr: "10000", compensationIdr: "0", cashPaidIdr: "0", netProfitIdr: String(30000 + 50000 - 300000 - 10000), liabilityIdr: "10000" });
    expect(s).not.toHaveProperty("adjustmentsIdr");
  });

  it("counts compensation as a cost, and a cash payout from a balance as money out, not profit", async () => {
    const c = await ensureCustomer(db, "u1", "a@b.c");
    await adjustBalance(db, c.id, "20000", "seed", "owner@x");
    await adjustBalance(db, c.id, "-10000", "paid at the office", "owner@x", { type: "cash_payout" });
    await adjustBalance(db, c.id, "5000", "sorry for the delay", "owner@x", { type: "compensation" });
    await db.update(balanceEntries).set({ createdAt: new Date("2026-12-05T02:00:00Z") });
    const s = await financeSummary(db, day);
    expect(s).toMatchObject({ correctionsIdr: "20000", compensationIdr: "5000", cashPaidIdr: "-10000", liabilityIdr: "15000" });
    // no orders: net = − corrections − compensation; the cash payout is not in it
    expect(s.netProfitIdr).toBe("-25000");
  });

  it("voids by a reversing entry, once, and audits both", async () => {
    const { id } = await addCashEntry(db, { occurredOn: "2026-12-05", direction: "out", category: "marketing", amountIdr: "250000", note: "Iklan" }, "owner@x");
    const v = await voidCashEntry(db, id, "owner@x");
    const list = await listCashEntries(db, { fromDay: "2026-12-05", toDay: "2026-12-05" });
    expect(list.find((e) => e.id === id)).toMatchObject({ reversed: true });
    expect(list.find((e) => e.id === v.id)).toMatchObject({ direction: "in", amountIdr: "250000", reversesId: id, note: "Correction: Iklan" });
    expect((await financeSummary(db, day)).cashOutIdr).toBe("0");
    expect(await err(voidCashEntry(db, id, "owner@x"))).toBe("ALREADY_VOIDED");
    expect(await err(voidCashEntry(db, v.id, "owner@x"))).toBe("IS_REVERSAL");
    expect(await err(voidCashEntry(db, "00000000-0000-0000-0000-000000000000", "owner@x"))).toBe("NOT_FOUND");
    expect((await db.select().from(auditLog)).map((a) => a.action).filter((a) => a.startsWith("cash.")).sort()).toEqual(["cash.add", "cash.void"]);
  });

  it("rejects bad input", async () => {
    const ok = { occurredOn: "2026-12-05", direction: "out" as const, category: "operational", amountIdr: "1000", note: "x" };
    for (const bad of [{ amountIdr: "0" }, { amountIdr: "10.5" }, { amountIdr: "-5" }, { category: "nope" }, { category: "capital" }, { note: "  " }, { note: "a".repeat(201) }, { occurredOn: "2026-13-01" }, { occurredOn: "05-12-2026" }])
      expect(await err(addCashEntry(db, { ...ok, ...bad }, "o"))).toBe("INVALID_INPUT");
    expect(await db.select().from(cashEntries)).toHaveLength(0);
  });
});
