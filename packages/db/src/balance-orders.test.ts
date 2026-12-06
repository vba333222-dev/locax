import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing";
import type { Db } from "./client";
import { addEntry, adjustBalance, ensureCustomer, getBalance, listEntries } from "./balance";
import { createOrder, expireDueOrders, listCustomerOrders, OrderError, recordDeposit, requoteOrder, transitionOrder, type OrderDeps, type RateInput } from "./orders";
import { auditLog, balanceEntries, customers, networks, orderEvents, orders, settings } from "./schema";
import { seed } from "./seed";
import { getSetting, setSetting } from "./settings";

let db: Db;
let close: () => Promise<void>;
const key = randomBytes(32);
const rate: RateInput = { status: "ok", rate: "16500", source: "indodax", transport: "ws", basis: "bid", ageMs: 800, staleMs: 30_000 };
let clock = new Date("2026-12-05T10:00:00Z");
const deps = (over: Partial<OrderDeps> = {}): OrderDeps => ({ getRate: async () => rate, ordersHardEnabled: true, accountsEnabled: true, encryptionKey: key, now: () => clock, ...over });
const bank = { usdt: "1000", networkId: "trc20", payoutMethod: "bank" as const, customerName: "Jane Visitor", customerContact: "jane@example.com", payoutDetails: { bankName: "BCA" } };
const atm = { ...bank, payoutMethod: "atm" as const, payoutDetails: { bank: "BCA", phoneNumber: "08123456789", acceptsTerms: true } };
const code = async (p: Promise<unknown>) => p.then(() => "ok", (e) => (e instanceof OrderError ? e.code : `other:${(e as Error).message}`));
let c: { id: string };

beforeAll(async () => {
  ({ db, close } = await createTestDb());
});
afterAll(() => close());
beforeEach(async () => {
  clock = new Date("2026-12-05T10:00:00Z");
  await db.delete(auditLog);
  await db.delete(balanceEntries);
  await db.delete(orderEvents);
  await db.delete(orders);
  await db.delete(customers);
  await db.delete(settings);
  await seed(db);
  await db.update(networks).set({ enabled: true, depositAddress: "TXyzExampleAddressForTestsOnly000000000" }).where(eq(networks.id, "trc20"));
  await setSetting(db, "orders_enabled", true, "test");
  c = await ensureCustomer(db, "user_1", "jane@example.com");
});

async function complete(reference: string, usdt: string) {
  // the test clock, not the wall clock: a real "now" past the quote's expiry would make the deposit late
  await recordDeposit(db, reference, { txHash: randomBytes(20).toString("hex"), amountUsdt: usdt, actor: "op" }, clock);
  for (const s of ["UNDER_REVIEW", "APPROVED", "PAYING_OUT", "COMPLETED"] as const) await transitionOrder(db, reference, s, "op", undefined, clock);
}

describe("ATM orders", () => {
  it("need an account while accounts are on, and split whole notes from the remainder", async () => {
    expect(await code(createOrder(db, deps(), atm))).toBe("ACCOUNT_REQUIRED");
    const o = await createOrder(db, deps(), { ...atm, customerId: c.id });
    expect(Number(o.atm!.atmIdr) % 100000).toBe(0);
    expect(Number(o.atm!.atmIdr) + Number(o.atm!.remainderIdr)).toBe(Number(o.totalPayoutIdr));
    expect(o.atm!.credited).toBe(false);
  });
  it("work as before, unsplit, while accounts are off", async () => {
    const o = await createOrder(db, deps({ accountsEnabled: false }), atm);
    expect(o.atm).toBeNull();
  });
  it("credit the remainder once, on COMPLETED", async () => {
    const o = await createOrder(db, deps(), { ...atm, customerId: c.id });
    await complete(o.reference, o.quote.usdtToSend);
    expect(await getBalance(db, c.id)).toBe(o.atm!.remainderIdr);
    const [row] = await db.select().from(orders).where(eq(orders.reference, o.reference));
    expect(await db.transaction((tx) => addEntry(tx, { customerId: c.id, amountIdr: "1", kind: "atm_remainder", orderId: row!.id, actor: "x" }))).toBe(false);
  });
  it("refuse a payout below one banknote", async () => {
    await setSetting(db, "atm_note_idr", "10000000", "t");
    expect(await code(createOrder(db, deps(), { ...atm, usdt: "100", customerId: c.id }))).toBe("ATM_TOO_SMALL");
    expect(await db.select().from(orders)).toHaveLength(0);
  });
});

describe("typed adjustments", () => {
  const err = (p: Promise<unknown>) => p.then(() => "ok", (e) => (e as { code?: string }).code ?? (e as Error).message);
  it("hold each type to its sign", async () => {
    expect(await err(adjustBalance(db, c.id, "-100", "sorry", "o", { type: "compensation" }))).toBe("INVALID_INPUT");
    expect(await err(adjustBalance(db, c.id, "100", "paid at the office", "o", { type: "cash_payout" }))).toBe("INVALID_INPUT");
    await adjustBalance(db, c.id, "5000", "sorry for the delay", "o", { type: "compensation" });
    await adjustBalance(db, c.id, "-2000", "paid at the office", "o", { type: "cash_payout" });
    await adjustBalance(db, c.id, "100", "seed", "o");
    expect((await listEntries(db, c.id)).map((e) => [e.amountIdr, e.adjustmentType])).toEqual([["100", "other"], ["-2000", "cash_payout"], ["5000", "compensation"]]);
  });
  it("order corrections need this customer's order, take any case, and can repeat; the remainder is still credited once", async () => {
    const o = await createOrder(db, deps(), { ...atm, customerId: c.id });
    const other = await ensureCustomer(db, "user_2", "other@example.com");
    expect(await err(adjustBalance(db, c.id, "500", "remainder short", "o", { type: "order_correction" }))).toBe("INVALID_INPUT");
    expect(await err(adjustBalance(db, other.id, "500", "remainder short", "o", { type: "order_correction", reference: o.reference }))).toBe("NOT_FOUND");
    expect(await err(adjustBalance(db, c.id, "500", "remainder short", "o", { type: "order_correction", reference: "LX-NOPE" }))).toBe("NOT_FOUND");
    await adjustBalance(db, c.id, "500", "remainder short", "o", { type: "order_correction", reference: ` ${o.reference.toLowerCase()} ` });
    await adjustBalance(db, c.id, "-200", "corrected too much", "o", { type: "order_correction", reference: o.reference });
    await complete(o.reference, o.quote.usdtToSend);
    const rows = await listEntries(db, c.id);
    expect(rows.filter((e) => e.kind === "adjustment").map((e) => [e.reference, e.adjustmentType])).toEqual([["" + o.reference, "order_correction"], [o.reference, "order_correction"]]);
    expect(rows.filter((e) => e.kind === "atm_remainder")).toHaveLength(1);
    expect(await getBalance(db, c.id)).toBe(String(300 + Number(o.atm!.remainderIdr)));
  });
});

describe("typed adjustments with a reference", () => {
  it("any type may name an order, and it is linked; a wrong one is refused", async () => {
    const o = await createOrder(db, deps(), { ...atm, customerId: c.id });
    await adjustBalance(db, c.id, "3000", "sorry for the slow payout", "o", { type: "compensation", reference: o.reference });
    expect(await adjustBalance(db, c.id, "1000", "sorry", "o", { type: "compensation", reference: "LX-NOPE" }).then(() => "ok", (e) => e.code)).toBe("NOT_FOUND");
    expect((await listEntries(db, c.id)).map((e) => [e.adjustmentType, e.reference])).toEqual([["compensation", o.reference]]);
  });
});

describe("using the balance", () => {
  it("takes the whole balance, adds it to the payout and returns it on cancel", async () => {
    await adjustBalance(db, c.id, "12050", "seed", "o");
    const o = await createOrder(db, deps(), { ...bank, customerId: c.id, useBalance: true });
    expect(o.balanceUsedIdr).toBe("12050");
    expect(Number(o.totalPayoutIdr) - Number(o.quote.payoutIdr)).toBe(12050);
    expect(await getBalance(db, c.id)).toBe("0");
    await transitionOrder(db, o.reference, "CANCELLED", "customer");
    expect(await getBalance(db, c.id)).toBe("12050");
  });
  it("with a zero balance is fine", async () => {
    const o = await createOrder(db, deps(), { ...bank, customerId: c.id, useBalance: true });
    expect(o.balanceUsedIdr).toBe("0");
    expect(await db.select().from(balanceEntries)).toHaveLength(0);
  });
  it("two orders at once: only one gets the balance", async () => {
    await adjustBalance(db, c.id, "12050", "seed", "o");
    const [a, b] = await Promise.all([createOrder(db, deps(), { ...bank, customerId: c.id, useBalance: true }), createOrder(db, deps(), { ...bank, customerId: c.id, useBalance: true })]);
    expect(Number(a.balanceUsedIdr) + Number(b.balanceUsedIdr)).toBe(12050);
    expect(await getBalance(db, c.id)).toBe("0");
  });
  it("expiry returns the balance; a revived order does not spend it again", async () => {
    await adjustBalance(db, c.id, "12050", "seed", "o");
    const o = await createOrder(db, deps(), { ...bank, customerId: c.id, useBalance: true });
    clock = new Date("2026-12-05T11:00:00Z");
    await expireDueOrders(db, clock);
    expect(await getBalance(db, c.id)).toBe("12050");
    await recordDeposit(db, o.reference, { txHash: randomBytes(20).toString("hex"), amountUsdt: o.quote.usdtToSend, actor: "op" }, clock);
    const r = await requoteOrder(db, deps(), o.reference, "op");
    expect(r.balanceUsedIdr).toBe("0");
    expect(r.totalPayoutIdr).toBe(r.quote.payoutIdr);
    expect(await getBalance(db, c.id)).toBe("12050");
  });
  it("is listed with the customer's orders", async () => {
    await createOrder(db, deps(), { ...bank, customerId: c.id });
    await createOrder(db, deps(), bank);
    expect(await listCustomerOrders(db, c.id)).toHaveLength(1);
  });
});

describe("review follow-ups", () => {
  it("an order refuses when the balance changed since the customer saw it, and takes nothing", async () => {
    await adjustBalance(db, c.id, "12050", "seed", "o");
    const e = await createOrder(db, deps(), { ...bank, customerId: c.id, useBalance: true, expectedBalanceIdr: "20000" }).catch((x) => x);
    expect(e).toBeInstanceOf(OrderError);
    expect(e.code).toBe("BALANCE_CHANGED");
    expect(e.detail).toEqual({ balanceIdr: "12050" });
    expect(await getBalance(db, c.id)).toBe("12050");
    expect(await db.select().from(orders)).toHaveLength(0);
    const o = await createOrder(db, deps(), { ...bank, customerId: c.id, useBalance: true, expectedBalanceIdr: "12050" });
    expect(o.balanceUsedIdr).toBe("12050");
  });
  it("a requote below one banknote tells the operator to refund", async () => {
    const o = await createOrder(db, deps(), { ...atm, usdt: "100", customerId: c.id });
    clock = new Date("2026-12-05T11:00:00Z");
    await expireDueOrders(db, clock);
    await recordDeposit(db, o.reference, { txHash: randomBytes(20).toString("hex"), amountUsdt: o.quote.usdtToSend, actor: "op" }, clock);
    await setSetting(db, "atm_note_idr", "10000000", "t");
    await expect(requoteOrder(db, deps(), o.reference, "op")).rejects.toThrow(/reject the order and refund/i);
  });
});

describe("payout method switches", () => {
  it("all methods are on by default, at least one must stay on", async () => {
    expect(await getSetting(db, "payout_methods")).toEqual({ cash: true, bank: true, ewallet: true, atm: true });
    await expect(setSetting(db, "payout_methods", { cash: false, bank: false, ewallet: false, atm: false }, "t")).rejects.toThrow();
  });
  it("a switched-off method refuses new orders; the others still work", async () => {
    await setSetting(db, "payout_methods", { cash: true, bank: true, ewallet: true, atm: false }, "t");
    expect(await code(createOrder(db, deps(), { ...atm, customerId: c.id }))).toBe("METHOD_UNAVAILABLE");
    expect(await code(createOrder(db, deps(), bank))).toBe("ok");
  });
});
