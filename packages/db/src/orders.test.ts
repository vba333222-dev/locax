import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing";
import type { Db } from "./client";
import { decryptJson } from "./crypto";
import { canonicalTxHash, cancelByCustomer, snapshotRate, createOrder, expireDueOrders, getPublicOrder, newReference, orderHistory, OrderError, readPayoutDetails, recordDeposit, requoteOrder, transitionOrder, type OrderDeps, type RateInput } from "./orders";
import { auditLog, networks, orders, settings } from "./schema";
import { seed } from "./seed";
import { getSetting, setSetting, SettingError } from "./settings";

let db: Db;
let close: () => Promise<void>;
const key = randomBytes(32);
const good: RateInput = { status: "ok", rate: "16500", source: "indodax", transport: "ws", basis: "bid", ageMs: 800, staleMs: 30_000 };
let rate: RateInput;
let t0: Date;
const deps = (over: Partial<OrderDeps> = {}): OrderDeps => ({ getRate: async () => rate, ordersHardEnabled: true, encryptionKey: key, now: () => t0, ...over });
const input = { usdt: "1000", networkId: "trc20", payoutMethod: "bank" as const, customerName: "Jane Visitor", customerContact: "jane@example.com", payoutDetails: { bank: "BCA", account: "1234567890" } };
const ADDR = "TXyzExampleAddressForTestsOnly000000000";

beforeAll(async () => {
  ({ db, close } = await createTestDb());
});
afterAll(() => close());
beforeEach(async () => {
  await db.delete(auditLog);
  await db.delete((await import("./schema.js")).orderEvents);
  await db.delete(orders);
  await db.delete(settings);
  await db.delete((await import("./schema.js")).locations);
  await db.delete(networks);
  await seed(db);
  await db.update(networks).set({ enabled: true, depositAddress: ADDR }).where(eq(networks.id, "trc20"));
  await setSetting(db, "orders_enabled", true, "test");
  rate = { ...good };
  t0 = new Date("2026-12-01T10:00:00Z");
});

const code = async (p: Promise<unknown>) => p.then(() => "ok", (e) => (e instanceof OrderError ? e.code : `other:${(e as Error).message}`));

describe("gates", () => {
  it("orders are closed by default after seeding", async () => {
    await setSetting(db, "orders_enabled", false, "test");
    expect(await code(createOrder(db, deps(), input))).toBe("ORDERS_CLOSED");
  });
  it("the environment hard switch alone or the setting alone is not enough", async () => {
    expect(await code(createOrder(db, deps({ ordersHardEnabled: false }), input))).toBe("ORDERS_CLOSED");
    await setSetting(db, "orders_enabled", false, "test");
    expect(await code(createOrder(db, deps({ ordersHardEnabled: true }), input))).toBe("ORDERS_CLOSED");
  });
  it("a corrupt orders_enabled row falls back to closed", async () => {
    await db.update(settings).set({ value: "yes please" }).where(eq(settings.key, "orders_enabled"));
    expect(await getSetting(db, "orders_enabled")).toBe(false);
  });
  it("seeded networks have no deposit address and are disabled", async () => {
    const [bep] = await db.select().from(networks).where(eq(networks.id, "bep20"));
    expect(bep).toMatchObject({ enabled: false, depositAddress: null });
    expect(await code(createOrder(db, deps(), { ...input, networkId: "bep20" }))).toBe("NETWORK_UNAVAILABLE");
  });
});

describe("createOrder", () => {
  it("locks the spec example quote and keeps fees separate", async () => {
    const o = await createOrder(db, deps(), input);
    expect(o.status).toBe("PENDING_DEPOSIT");
    expect(o.quote).toMatchObject({ usdt: "1000", rate: "16500", grossIdr: "16500000", spreadIdr: "115500", spreadPercent: "0.7", serviceFeeIdr: "330000", networkFeeIdr: "33000", payoutIdr: "16021500", courierFeeIdr: "0", source: "indodax", transport: "ws" });
    expect(o.quote.usdtToSend).toMatch(/^1000\.00\d{1,2}$/);
    expect(o.depositAddress).toBe(ADDR);
    expect(o.quoteExpiresAt).toBe("2026-12-01T10:05:00.000Z");
    expect(o.reference).toMatch(/^LX-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/);
  });

  it("refuses without a fresh rate and never substitutes one", async () => {
    for (const bad of [{ ...good, status: "unavailable" as const, rate: null }, { ...good, ageMs: 30_001 }, { ...good, ageMs: null }]) {
      rate = bad;
      expect(await code(createOrder(db, deps(), input))).toBe("RATE_UNAVAILABLE");
    }
    expect(await code(createOrder(db, deps({ getRate: async () => Promise.reject(new Error("worker down")) }), input))).toBe("RATE_UNAVAILABLE");
    expect(await db.select().from(orders)).toHaveLength(0);
  });

  it("accepts a degraded (backup/REST) rate and records how it was obtained", async () => {
    rate = { ...good, status: "degraded", source: "tokocrypto", transport: "rest" };
    const o = await createOrder(db, deps(), input);
    expect(o.quote).toMatchObject({ source: "tokocrypto", transport: "rest" });
  });

  it("rejects out-of-range amounts and bad input", async () => {
    for (const usdt of ["19", "5001", "abc", "-5", "1e3", ""]) expect(await code(createOrder(db, deps(), { ...input, usdt }))).toBe("QUOTE_INVALID");
    expect(await code(createOrder(db, deps(), { ...input, customerName: "J" }))).toBe("INVALID_INPUT");
    expect(await code(createOrder(db, deps(), { ...input, payoutMethod: "crypto" as never }))).toBe("INVALID_INPUT");
  });

  it("cash needs a delivery area; courier fee is a separate line and is not deducted from the payout", async () => {
    expect(await code(createOrder(db, deps(), { ...input, payoutMethod: "cash" }))).toBe("LOCATION_UNAVAILABLE");
    expect(await code(createOrder(db, deps(), { ...input, payoutMethod: "cash", locationSlug: "canggu" }))).toBe("LOCATION_UNAVAILABLE");
    const o = await createOrder(db, deps(), { ...input, payoutMethod: "cash", locationSlug: "kuta" });
    expect(o.quote).toMatchObject({ courierFeeIdr: "50000", payoutIdr: "16021500" });
  });

  it("encrypts payout details at rest and only decrypts with the right key", async () => {
    const o = await createOrder(db, deps(), input);
    const [row] = await db.select().from(orders).where(eq(orders.reference, o.reference));
    expect(row!.payoutDetailsEnc).toMatch(/^v1\./);
    expect(row!.payoutDetailsEnc).not.toContain("1234567890");
    expect(decryptJson(row!.payoutDetailsEnc!, key)).toEqual(input.payoutDetails);
    expect(await readPayoutDetails(db, o.reference, key)).toEqual(input.payoutDetails);
    expect(() => decryptJson(row!.payoutDetailsEnc!, randomBytes(32))).toThrow();
    const tampered = row!.payoutDetailsEnc!.slice(0, -2) + (row!.payoutDetailsEnc!.endsWith("AA") ? "BB" : "AA");
    expect(() => decryptJson(tampered, key)).toThrow();
  });

  it("the public view hides contact details and the deposit address once not pending", async () => {
    const o = await createOrder(db, deps(), input);
    expect(JSON.stringify(o)).not.toMatch(/jane@example|Jane|1234567890/);
    await transitionOrder(db, o.reference, "CANCELLED", "customer");
    expect((await getPublicOrder(db, o.reference)).depositAddress).toBeNull();
  });

  it("references are unique and unguessable-looking", () => {
    const set = new Set(Array.from({ length: 5000 }, newReference));
    expect(set.size).toBe(5000);
  });
});

describe("the amount to send names one order", () => {
  const amounts = async (n: number) => {
    const out: string[] = [];
    for (let i = 0; i < n; i++) out.push((await createOrder(db, deps(), input)).quote.usdtToSend);
    return out;
  };

  it("adds under one cent, never repeats it while unpaid, and stores what the customer sees", async () => {
    const got = await amounts(99);
    expect(new Set(got).size).toBe(99);
    for (const a of got) expect(Number(a) > 1000 && Number(a) < 1000.01).toBe(true);
    const rows = await db.select({ a: orders.usdtToSend, base: orders.usdtAmount }).from(orders);
    expect(rows.map((r) => Number(r.a)).sort()).toEqual(got.map(Number).sort());
    expect(new Set(rows.map((r) => r.base))).toEqual(new Set(["1000.00000000"]));
    // the 99 small steps are taken: the next one uses a slightly larger one instead of repeating
    const [next] = await amounts(1);
    expect(got).not.toContain(next);
    expect(Number(next) > 1000.0099 && Number(next) < 1000.1).toBe(true);
  });

  it("orders created at the same moment still get different amounts", async () => {
    const os = await Promise.all(Array.from({ length: 10 }, () => createOrder(db, deps(), input)));
    expect(new Set(os.map((o) => o.quote.usdtToSend)).size).toBe(10);
  });

  it("a requote keeps the amount the customer already sent", async () => {
    const o = await createOrder(db, deps(), input);
    await recordDeposit(db, o.reference, { txHash: "a7".repeat(32), amountUsdt: o.quote.usdtToSend, actor: "op" }, new Date("2026-12-01T10:30:00Z"));
    const q = await requoteOrder(db, deps(), o.reference, "op");
    expect(q.quote.usdtToSend).toBe(o.quote.usdtToSend);
    const [row] = await db.select().from(orders).where(eq(orders.reference, o.reference));
    expect(Number(row!.usdtToSend)).toBe(Number(o.quote.usdtToSend));
  });
});

describe("too many unpaid orders", () => {
  it("refuses a contact's next order past the limit for a day, in any letter case; other contacts and paid orders are free", async () => {
    const d = deps({ maxUnpaidPerContact: 2 });
    const a = await createOrder(db, d, input);
    await createOrder(db, d, { ...input, customerContact: "JANE@example.com " });
    expect(await code(createOrder(db, d, input))).toBe("TOO_MANY_ORDERS");
    expect(await code(createOrder(db, d, { ...input, customerContact: "other@example.com" }))).toBe("ok");
    await recordDeposit(db, a.reference, { txHash: "a8".repeat(32), amountUsdt: "1000", actor: "op" }, new Date("2026-12-01T10:01:00Z"));
    expect(await code(createOrder(db, d, input))).toBe("ok");
    expect(await code(createOrder(db, d, input))).toBe("TOO_MANY_ORDERS");
    t0 = new Date("2026-12-02T10:00:01Z");
    expect(await code(createOrder(db, deps({ maxUnpaidPerContact: 2 }), input))).toBe("ok");
  });
});

describe("quote is never silently changed", () => {
  it("later pricing or rate changes do not touch an existing order", async () => {
    const o = await createOrder(db, deps(), input);
    await setSetting(db, "pricing", { feeMode: "DEDUCT_PERCENT", servicePercent: "5", fixedServiceFeeIdr: "0", minUsdt: "20", maxUsdt: "5000", minPayoutIdr: "100000" }, "admin");
    await db.update(networks).set({ feeAmount: "9" }).where(eq(networks.id, "trc20"));
    const again = await getPublicOrder(db, o.reference);
    expect(again.quote).toEqual(o.quote);
    expect(again.quoteVersion).toBe(1);
  });
});

describe("lifecycle", () => {
  it("expires overdue orders exactly once, 3 minutes after the quote, and records it", async () => {
    const o = await createOrder(db, deps(), input);
    expect(await expireDueOrders(db, new Date("2026-12-01T10:04:59Z"))).toBe(0);
    expect(await expireDueOrders(db, new Date("2026-12-01T10:05:01Z"))).toBe(0); // inside the grace
    expect(await expireDueOrders(db, new Date("2026-12-01T10:07:59Z"))).toBe(0);
    expect(await expireDueOrders(db, new Date("2026-12-01T10:08:01Z"))).toBe(1);
    expect(await expireDueOrders(db, new Date("2026-12-01T10:09:00Z"))).toBe(0);
    expect((await getPublicOrder(db, o.reference)).status).toBe("EXPIRED");
    expect((await orderHistory(db, o.reference)).map((e) => e.toStatus)).toEqual(["PENDING_DEPOSIT", "EXPIRED"]);
  });

  it("the deposit address disappears at the quote time even inside the grace", async () => {
    const o = await createOrder(db, deps(), input);
    expect((await getPublicOrder(db, o.reference, new Date("2026-12-01T10:04:00Z"))).depositAddress).toBe(ADDR);
    const late = await getPublicOrder(db, o.reference, new Date("2026-12-01T10:06:00Z"));
    expect(late.status).toBe("PENDING_DEPOSIT");
    expect(late.depositAddress).toBeNull();
  });

  it("a customer can cancel before the quote expires, not after (a payment may be on its way)", async () => {
    const o = await createOrder(db, deps(), input);
    expect(await code(cancelByCustomer(db, o.reference, new Date("2026-12-01T10:06:00Z")))).toBe("INVALID_TRANSITION");
    expect((await getPublicOrder(db, o.reference)).status).toBe("PENDING_DEPOSIT");
    expect(await cancelByCustomer(db, o.reference, new Date("2026-12-01T10:04:00Z"))).toBe("CANCELLED");
  });

  it("the dashboard visit right after expiry does not expire a paid order", async () => {
    const o = await createOrder(db, deps(), input);
    expect(await expireDueOrders(db, new Date("2026-12-01T10:06:00Z"))).toBe(0);
    expect((await getPublicOrder(db, o.reference)).status).toBe("PENDING_DEPOSIT");
  });

  it("on-time deposit -> DEPOSIT_RECEIVED, then the normal path to COMPLETED", async () => {
    const o = await createOrder(db, deps(), input);
    const tx = "a".repeat(64);
    expect(await recordDeposit(db, o.reference, { txHash: tx, amountUsdt: "1000", actor: "op1" }, new Date("2026-12-01T10:02:00Z"))).toBe("DEPOSIT_RECEIVED");
    for (const s of ["UNDER_REVIEW", "APPROVED", "PAYING_OUT", "COMPLETED"] as const) await transitionOrder(db, o.reference, s, "op1");
    const hist = await orderHistory(db, o.reference);
    expect(hist.map((e) => e.toStatus)).toEqual(["PENDING_DEPOSIT", "DEPOSIT_RECEIVED", "UNDER_REVIEW", "APPROVED", "PAYING_OUT", "COMPLETED"]);
    const [row] = await db.select().from(orders).where(eq(orders.reference, o.reference));
    expect(row!.completedAt).not.toBeNull();
  });

  it("late deposit (after expiry) is never auto-accepted at the old price: requote required, then explicit requote", async () => {
    const o = await createOrder(db, deps(), input);
    await expireDueOrders(db, new Date("2026-12-01T10:09:00Z"));
    expect(await recordDeposit(db, o.reference, { txHash: "b".repeat(64), amountUsdt: "1000", actor: "op1" }, new Date("2026-12-01T10:30:00Z"))).toBe("REQUOTE_REQUIRED");
    rate = { ...good, rate: "16300" };
    const q = await requoteOrder(db, deps({ now: () => new Date("2026-12-01T10:31:00Z") }), o.reference, "op1");
    expect(q.quoteVersion).toBe(2);
    expect(q.quote.rate).toBe("16300");
    expect(q.quote.payoutIdr).not.toBe(o.quote.payoutIdr);
    expect(q.quoteExpiresAt).toBe("2026-12-01T10:36:00.000Z");
    const hist = await orderHistory(db, o.reference);
    expect(hist.at(-1)!.note).toMatch(/requoted v1->v2: payout 16021500 -> /);
    await transitionOrder(db, o.reference, "UNDER_REVIEW", "op1"); // allowed now that a requote exists
  });

  it("a late deposit cannot move on to review without an explicit requote", async () => {
    const o = await createOrder(db, deps(), input);
    await expireDueOrders(db, new Date("2026-12-01T10:09:00Z"));
    await recordDeposit(db, o.reference, { txHash: "7".repeat(64), amountUsdt: "1000", actor: "op1" }, new Date("2026-12-01T10:30:00Z"));
    expect(await code(transitionOrder(db, o.reference, "UNDER_REVIEW", "op1"))).toBe("INVALID_TRANSITION");
    await transitionOrder(db, o.reference, "REJECTED", "op1", "customer declined new rate");
  });

  it("an on-time deposit that is also past expiry by timestamp (job not yet run) is treated as late", async () => {
    const o = await createOrder(db, deps(), input);
    expect(await recordDeposit(db, o.reference, { txHash: "c".repeat(64), amountUsdt: "1000", actor: "op" }, new Date("2026-12-01T10:05:01Z"))).toBe("REQUOTE_REQUIRED");
  });

  it("flags an amount mismatch in the history and refuses duplicate or malformed tx hashes", async () => {
    const o = await createOrder(db, deps(), input);
    await recordDeposit(db, o.reference, { txHash: "d".repeat(64), amountUsdt: "990", actor: "op" }, new Date("2026-12-01T10:01:00Z"));
    expect((await orderHistory(db, o.reference)).at(-1)!.note).toMatch(/AMOUNT MISMATCH: expected 1000\.00\d{6}, received 990/);
    const o2 = await createOrder(db, deps(), input);
    expect(await code(recordDeposit(db, o2.reference, { txHash: "d".repeat(64), amountUsdt: "1000", actor: "op" }))).toBe("CONFLICT");
    expect(await code(recordDeposit(db, o2.reference, { txHash: "zz", amountUsdt: "1000", actor: "op" }))).toBe("INVALID_INPUT");
    expect(await code(recordDeposit(db, o2.reference, { txHash: "e".repeat(64), amountUsdt: "1e3", actor: "op" }))).toBe("INVALID_INPUT");
  });

  it("exact amount with trailing zeros is not a mismatch", async () => {
    const o = await createOrder(db, deps(), input);
    await recordDeposit(db, o.reference, { txHash: "f".repeat(64), amountUsdt: `${Number(o.quote.usdtToSend).toFixed(4)}00`, actor: "op" }, new Date("2026-12-01T10:01:00Z"));
    expect((await orderHistory(db, o.reference)).at(-1)!.note).toBe("deposit confirmed");
  });

  it("paid on time, recorded late: keeps the locked rate", async () => {
    const o = await createOrder(db, deps(), input);
    expect(await recordDeposit(db, o.reference, { txHash: "e1".repeat(32), amountUsdt: "1000", actor: "op", receivedAt: new Date("2026-12-01T10:03:00Z") }, new Date("2026-12-01T10:07:00Z"))).toBe("DEPOSIT_RECEIVED");
  });

  it("boundary is on time: paid at the exact second the quote expires", async () => {
    const o = await createOrder(db, deps(), input);
    expect(await recordDeposit(db, o.reference, { txHash: "e2".repeat(32), amountUsdt: "1000", actor: "op", receivedAt: new Date("2026-12-01T10:05:00.000Z") }, new Date("2026-12-01T10:06:00Z"))).toBe("DEPOSIT_RECEIVED");
  });

  it("paid inside grace but after expiry is late: never the old price", async () => {
    const o = await createOrder(db, deps(), input);
    expect(await recordDeposit(db, o.reference, { txHash: "e3".repeat(32), amountUsdt: "1000", actor: "op", receivedAt: new Date("2026-12-01T10:06:00Z") }, new Date("2026-12-01T10:06:30Z"))).toBe("REQUOTE_REQUIRED");
  });

  it("an expired order paid on time goes to requote with a note", async () => {
    const o = await createOrder(db, deps(), input);
    await expireDueOrders(db, new Date("2026-12-01T10:09:00Z"));
    expect(await recordDeposit(db, o.reference, { txHash: "e4".repeat(32), amountUsdt: "1000", actor: "op", receivedAt: new Date("2026-12-01T10:03:00Z") }, new Date("2026-12-01T10:10:00Z"))).toBe("REQUOTE_REQUIRED");
    expect((await orderHistory(db, o.reference)).at(-1)!.note).toMatch(/paid on time per chain at 2026-12-01T10:03:00\.000Z/);
  });

  it("refuses a transfer time in the future or before the order", async () => {
    const o = await createOrder(db, deps(), input);
    const now = new Date("2026-12-01T10:02:00Z");
    expect(await code(recordDeposit(db, o.reference, { txHash: "e5".repeat(32), amountUsdt: "1000", actor: "op", receivedAt: new Date("2026-12-01T10:04:00Z") }, now))).toBe("INVALID_INPUT");
    expect(await code(recordDeposit(db, o.reference, { txHash: "e5".repeat(32), amountUsdt: "1000", actor: "op", receivedAt: new Date("2026-12-01T09:58:00Z") }, now))).toBe("INVALID_INPUT");
    expect((await getPublicOrder(db, o.reference)).status).toBe("PENDING_DEPOSIT");
  });

  it("the database refuses a non-canonical deposit tx hash", async () => {
    const o = await createOrder(db, deps(), input);
    const err = await db.update(orders).set({ depositTxHash: "0xAB" + "c".repeat(62) }).where(eq(orders.reference, o.reference)).then(() => null, (e: Error & { cause?: Error }) => e);
    expect(err?.cause?.message ?? "update was accepted").toMatch(/orders_tx_canonical/);
  });

  it("canonicalTxHash lowercases, trims and drops 0x", () => {
    expect(canonicalTxHash("  0xABcd12\n")).toBe("abcd12");
    expect(canonicalTxHash("0XFF")).toBe("ff");
    expect(canonicalTxHash("ab".repeat(32))).toBe("ab".repeat(32));
  });

  it("the same tx in another letter case is a CONFLICT", async () => {
    const o1 = await createOrder(db, deps(), input);
    const o2 = await createOrder(db, deps(), input);
    const h = "ab".repeat(32);
    await recordDeposit(db, o1.reference, { txHash: h, amountUsdt: "1000", actor: "op" }, new Date("2026-12-01T10:01:00Z"));
    expect(await code(recordDeposit(db, o2.reference, { txHash: h.toUpperCase(), amountUsdt: "1000", actor: "op" }, new Date("2026-12-01T10:01:00Z")))).toBe("CONFLICT");
  });

  it("the same BSC tx with and without 0x is a CONFLICT, stored without 0x", async () => {
    const o1 = await createOrder(db, deps(), input);
    const o2 = await createOrder(db, deps(), input);
    const h = "cd".repeat(32);
    await recordDeposit(db, o1.reference, { txHash: "0x" + h, amountUsdt: "1000", actor: "op" }, new Date("2026-12-01T10:01:00Z"));
    expect(await code(recordDeposit(db, o2.reference, { txHash: h, amountUsdt: "1000", actor: "op" }, new Date("2026-12-01T10:01:00Z")))).toBe("CONFLICT");
    const [row] = await db.select().from(orders).where(eq(orders.reference, o1.reference));
    expect(row!.depositTxHash).toBe(h);
  });

  it("canonicalises whitespace", async () => {
    const o = await createOrder(db, deps(), input);
    const h = "9f".repeat(32);
    await recordDeposit(db, o.reference, { txHash: ` ${h}\n`, amountUsdt: "1000", actor: "op" }, new Date("2026-12-01T10:01:00Z"));
    const [row] = await db.select().from(orders).where(eq(orders.reference, o.reference));
    expect(row!.depositTxHash).toBe(h);
  });

  it("concurrent record of one tx: exactly one succeeds, the other is a CONFLICT", async () => {
    const o1 = await createOrder(db, deps(), input);
    const o2 = await createOrder(db, deps(), input);
    const h = "5e".repeat(32);
    const at = new Date("2026-12-01T10:01:00Z");
    const r = await Promise.allSettled([
      recordDeposit(db, o1.reference, { txHash: h, amountUsdt: "1000", actor: "op1" }, at),
      recordDeposit(db, o2.reference, { txHash: h.toUpperCase(), amountUsdt: "1000", actor: "op2" }, at),
    ]);
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    const failed = r.find((x) => x.status === "rejected") as PromiseRejectedResult;
    expect(failed.reason).toBeInstanceOf(OrderError);
    expect((failed.reason as OrderError).code).toBe("CONFLICT");
  });

  it("refuses invalid transitions", async () => {
    const o = await createOrder(db, deps(), input);
    for (const bad of ["COMPLETED", "APPROVED", "PAYING_OUT", "REFUNDED"] as const) expect(await code(transitionOrder(db, o.reference, bad, "op"))).toBe("INVALID_TRANSITION");
    await transitionOrder(db, o.reference, "CANCELLED", "customer");
    expect(await code(transitionOrder(db, o.reference, "DEPOSIT_RECEIVED", "op"))).toBe("INVALID_TRANSITION");
    expect(await code(transitionOrder(db, "LX-NOPE0-NOPE0", "CANCELLED", "op"))).toBe("NOT_FOUND");
  });

  it("two operators racing: exactly one transition wins, history stays consistent", async () => {
    const o = await createOrder(db, deps(), input);
    await recordDeposit(db, o.reference, { txHash: "9".repeat(64), amountUsdt: "1000", actor: "op" }, new Date("2026-12-01T10:01:00Z"));
    await transitionOrder(db, o.reference, "UNDER_REVIEW", "op");
    const results = await Promise.all([code(transitionOrder(db, o.reference, "APPROVED", "opA")), code(transitionOrder(db, o.reference, "REQUOTE_REQUIRED", "opB"))]);
    expect(results.filter((r) => r === "ok")).toHaveLength(1);
    const hist = await orderHistory(db, o.reference);
    expect(hist.filter((e) => e.fromStatus === "UNDER_REVIEW")).toHaveLength(1);
  });

  it("rejected orders must be refunded, nothing else", async () => {
    const o = await createOrder(db, deps(), input);
    await recordDeposit(db, o.reference, { txHash: "8".repeat(64), amountUsdt: "1000", actor: "op" }, new Date("2026-12-01T10:01:00Z"));
    await transitionOrder(db, o.reference, "REJECTED", "op", "failed ID check");
    expect(await code(transitionOrder(db, o.reference, "COMPLETED", "op"))).toBe("INVALID_TRANSITION");
    await transitionOrder(db, o.reference, "REFUNDED", "op");
  });
});

describe("settings and constraints", () => {
  it("validates and audits settings changes", async () => {
    await expect(setSetting(db, "pricing", { feeMode: "DEDUCT_PERCENT", servicePercent: "100", fixedServiceFeeIdr: "0", minUsdt: "20", maxUsdt: "5000", minPayoutIdr: "0" }, "a")).rejects.toThrow(SettingError);
    await expect(setSetting(db, "pricing", { feeMode: "DEDUCT_PERCENT", servicePercent: "2", fixedServiceFeeIdr: "0", minUsdt: "100", maxUsdt: "50", minPayoutIdr: "0" }, "a")).rejects.toThrow(SettingError);
    await expect(setSetting(db, "pricing", { feeMode: "DEDUCT_PERCENT", servicePercent: "-1", fixedServiceFeeIdr: "0", minUsdt: "1", maxUsdt: "5", minPayoutIdr: "0" }, "a")).rejects.toThrow(SettingError);
    await expect(setSetting(db, "quote_validity_seconds", 5, "a")).rejects.toThrow(SettingError);
    await setSetting(db, "quote_validity_seconds", 600, "alice");
    const log = (await db.select().from(auditLog)).filter((l) => l.action === "setting.update" && l.target === "quote_validity_seconds").at(-1);
    expect(log).toMatchObject({ actor: "alice", detail: { from: 300, to: 600 } });
  });

  it("the database itself rejects nonsense rows (defense in depth)", async () => {
    const o = await createOrder(db, deps(), input);
    await expect(db.update(orders).set({ payoutIdr: "0" }).where(eq(orders.reference, o.reference))).rejects.toThrow();
    await expect(db.update(orders).set({ payoutMethod: "crypto" }).where(eq(orders.reference, o.reference))).rejects.toThrow();
    await expect(db.update(networks).set({ feeAmount: "-1" })).rejects.toThrow();
  });

  it("seed is idempotent and does not reopen orders or addresses", async () => {
    await seed(db);
    expect(await getSetting(db, "orders_enabled")).toBe(false);
    const [t] = await db.select().from(networks).where(eq(networks.id, "trc20"));
    expect(t!.depositAddress).toBe(ADDR);
  });
});

describe("cardless ATM payout", () => {
  it("creates an ATM order with no courier fee and keeps the details encrypted", async () => {
    const o = await createOrder(db, deps(), { ...input, payoutMethod: "atm", payoutDetails: { bank: "BCA", phoneNumber: "+6281234567890", acceptsTerms: true } });
    expect(o.payoutMethod).toBe("atm");
    expect(o.quote.courierFeeIdr).toBe("0");
    const [row] = await db.select().from(orders).where(eq(orders.reference, o.reference));
    expect(row!.payoutMethod).toBe("atm");
    expect(JSON.stringify(row)).not.toContain("6281234567890");
  });
  it("still refuses an unknown method", async () => {
    expect(await code(createOrder(db, deps(), { ...input, payoutMethod: "crypto" as never }))).toBe("INVALID_INPUT");
  });
});

describe("rate spread is locked with the order", () => {
  it("stores the spread line and percent in the order row", async () => {
    const o = await createOrder(db, deps(), input);
    const [row] = await db.select().from(orders).where(eq(orders.reference, o.reference));
    expect(row).toMatchObject({ spreadIdr: "115500", spreadPercent: "0.7000" });
  });
  it("a pricing row saved before the spread existed reads with the 0.7% default", async () => {
    const { spreadPercent: _drop, ...old } = (await getSetting(db, "pricing")) as unknown as Record<string, string>;
    await db.update(settings).set({ value: old }).where(eq(settings.key, "pricing"));
    expect((await getSetting(db, "pricing")).spreadPercent).toBe("0.7");
    expect((await getSetting(db, "pricing")).maxUsdt).toBe(old.maxUsdt);
  });
});

describe("finance rate snapshots", () => {
  const snap = async (ref: string) => {
    const [r] = await db.select().from(orders).where(eq(orders.reference, ref));
    return { dep: r!.depositRateIdr, depAt: r!.depositRateAt, done: r!.completeRateIdr, doneAt: r!.completeRateAt };
  };
  const toPaying = async (ref: string) => {
    for (const s of ["UNDER_REVIEW", "APPROVED", "PAYING_OUT"] as const) await transitionOrder(db, ref, s, "op1");
  };

  it("snapshotRate takes only a fresh, present rate", () => {
    expect(snapshotRate({ ...good, rate: "16250.5" })).toBe("16250.5");
    expect(snapshotRate(null)).toBeNull();
    expect(snapshotRate({ ...good, status: "unavailable" })).toBeNull();
    expect(snapshotRate({ ...good, rate: null })).toBeNull();
    expect(snapshotRate({ ...good, ageMs: 40_000 })).toBeNull();
    expect(snapshotRate({ ...good, ageMs: null })).toBeNull();
  });

  it("locks the deposit rate with the deposit and the completion rate at COMPLETED, never overwriting", async () => {
    const o = await createOrder(db, deps(), input);
    const at = new Date("2026-12-01T10:02:00Z");
    await recordDeposit(db, o.reference, { txHash: "f".repeat(64), amountUsdt: "1000", actor: "op1", rateIdr: "16300" }, at);
    expect(await snap(o.reference)).toMatchObject({ dep: "16300.0000", depAt: at, done: null });
    await toPaying(o.reference);
    const done = new Date("2026-12-01T11:00:00Z");
    await transitionOrder(db, o.reference, "COMPLETED", "op1", undefined, done, { rateIdr: "16400" });
    expect(await snap(o.reference)).toMatchObject({ dep: "16300.0000", depAt: at, done: "16400.0000", doneAt: done });
  });

  it("fills a missing deposit rate at completion; a dead feed leaves both empty and blocks nothing", async () => {
    const a = await createOrder(db, deps(), input);
    await recordDeposit(db, a.reference, { txHash: "e".repeat(64), amountUsdt: "1000", actor: "op1", rateIdr: null }, new Date("2026-12-01T10:02:00Z"));
    await toPaying(a.reference);
    await transitionOrder(db, a.reference, "COMPLETED", "op1", undefined, new Date(), { rateIdr: "16400" });
    expect(await snap(a.reference)).toMatchObject({ dep: "16400.0000", done: "16400.0000" });

    const b = await createOrder(db, deps(), input);
    await recordDeposit(db, b.reference, { txHash: "d".repeat(64), amountUsdt: "1000", actor: "op1" }, new Date("2026-12-01T10:02:00Z"));
    await toPaying(b.reference);
    await transitionOrder(db, b.reference, "COMPLETED", "op1");
    expect(await snap(b.reference)).toMatchObject({ dep: null, done: null });
  });
});
