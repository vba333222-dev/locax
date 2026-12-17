import { randomBytes } from "node:crypto";
import Decimal from "decimal.js";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing";
import type { Db } from "./client";
import { createOrder, expireDueOrders, OrderError, type OrderDeps, type RateInput } from "./orders";
import { countNewTransfers, dismissTransfer, getIncomingTransfer, reopenTransfer, getWatchState, latestBlockTime, listIncomingTransfers, listWatchStates, recordTransferDeposit, saveIncomingTransfers, setWatchState, suggestOrders, watchTargets, type ChainTransfer } from "./deposits";
import { auditLog, depositWatchState, incomingTransfers, networks, orderEvents, orders, settings, locations } from "./schema";
import { seed } from "./seed";
import { setSetting } from "./settings";

let db: Db;
let close: () => Promise<void>;
const key = randomBytes(32);
const good: RateInput = { status: "ok", rate: "16500", source: "indodax", transport: "ws", basis: "bid", ageMs: 800, staleMs: 30_000 };
let t0: Date;
const deps = (now: () => Date = () => t0): OrderDeps => ({ getRate: async () => good, ordersHardEnabled: true, encryptionKey: key, now });
const input = { usdt: "1000", networkId: "trc20", payoutMethod: "bank" as const, customerName: "Jane Visitor", customerContact: "jane@example.com", payoutDetails: { bank: "BCA", account: "1234567890" } };
const ADDR = "TXyzExampleAddressForTestsOnly000000000";
const ADDR2 = "TSecondExampleAddressForTestsOnly00000";
const BSC = "0x1111111111111111111111111111111111111111";
const at = (hhmm: string) => new Date(`2026-12-01T${hhmm}:00Z`);
const HASH = "0xAB" + "c".repeat(62);

const xfer = (over: Partial<ChainTransfer> = {}): ChainTransfer => ({ txHash: HASH, logIndex: 0, fromAddress: "TSender", toAddress: ADDR, amountUsdt: "1000.00000000", rawValue: "1000000000", decimals: 6, blockTime: at("10:03"), blockNumber: 100, ...over });
const code = async (p: Promise<unknown>) => p.then(() => "ok", (e) => (e instanceof OrderError ? e.code : `other:${(e as Error).message}`));
const mk = (usdt: string, networkId = "trc20") => createOrder(db, deps(), { ...input, usdt, networkId });
const only = async () => (await listIncomingTransfers(db, {}))[0]!;

beforeAll(async () => {
  ({ db, close } = await createTestDb());
});
afterAll(() => close());
beforeEach(async () => {
  await db.delete(auditLog);
  await db.delete(incomingTransfers);
  await db.delete(depositWatchState);
  await db.delete(orderEvents);
  await db.delete(orders);
  await db.delete(settings);
  await db.delete(locations);
  await db.delete(networks);
  await seed(db);
  await db.update(networks).set({ enabled: true, depositAddress: ADDR }).where(eq(networks.id, "trc20"));
  await setSetting(db, "orders_enabled", true, "test");
  t0 = at("10:00");
});

describe("incoming transfers", () => {
  it("stores a transfer once, however often the chain is re-read", async () => {
    expect(await saveIncomingTransfers(db, "trc20", [xfer()])).toBe(1);
    expect(await saveIncomingTransfers(db, "trc20", [xfer()])).toBe(0);
    expect(await saveIncomingTransfers(db, "trc20", [])).toBe(0);
    const rows = await listIncomingTransfers(db, {});
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ txHash: "ab" + "c".repeat(62), status: "NEW", amountUsdt: "1000.00000000", rawValue: "1000000000", decimals: 6, orderId: null });
    // a second transfer inside the same transaction is told apart by its log index
    expect(await saveIncomingTransfers(db, "trc20", [xfer({ logIndex: 1 })])).toBe(1);
    expect(await listIncomingTransfers(db, { status: "NEW" })).toHaveLength(2);
    expect(await latestBlockTime(db, "trc20", ADDR)).toEqual(at("10:03"));
    expect(await latestBlockTime(db, "trc20", ADDR2)).toBeNull();
  });

  it("lists newest first and filters by status", async () => {
    await saveIncomingTransfers(db, "trc20", [xfer({ txHash: "a".repeat(64), blockTime: at("09:00") }), xfer({ txHash: "b".repeat(64), blockTime: at("11:00") })]);
    expect((await listIncomingTransfers(db, {})).map((r) => r.txHash[0])).toEqual(["b", "a"]);
    const first = (await listIncomingTransfers(db, {}))[0]!;
    await dismissTransfer(db, first.id, "op", "test deposit by owner");
    expect(await listIncomingTransfers(db, { status: "NEW" })).toHaveLength(1);
    expect(await listIncomingTransfers(db, { status: "DISMISSED" })).toHaveLength(1);
    expect(await listIncomingTransfers(db, { limit: 1 })).toHaveLength(1);
    expect(await getIncomingTransfer(db, first.id)).toMatchObject({ status: "DISMISSED" });
    expect(await getIncomingTransfer(db, "00000000-0000-0000-0000-000000000000")).toBeNull();
  });

  it("the database refuses a non-canonical transfer hash", async () => {
    const err = await db.insert(incomingTransfers).values({ networkId: "trc20", txHash: HASH, fromAddress: "a", toAddress: ADDR, amountUsdt: "1", rawValue: "1", decimals: 6, blockTime: t0 }).then(() => null, (e: Error & { cause?: Error }) => e);
    expect(err?.cause?.message ?? "insert was accepted").toMatch(/incoming_tx_canonical/);
  });
});

describe("only LocaX transfers", () => {
  const shown = async () => (await listIncomingTransfers(db, { status: "NEW", locaxOnly: true })).map((t) => t.txHash[0]);

  it("leaves out wallet transfers no LocaX order can explain", async () => {
    await saveIncomingTransfers(db, "trc20", [xfer()]);
    expect(await shown()).toEqual([]);
    expect(await countNewTransfers(db)).toBe(0);
    await mk("1000"); // 10:00, three minutes before the transfer
    expect(await shown()).toEqual(["a"]);
    expect(await countNewTransfers(db)).toBe(1);
  });

  it("needs the order's own address and a time after the order, within a day unless the amount is the order's", async () => {
    await mk("1000");
    await saveIncomingTransfers(db, "trc20", [xfer({ txHash: "1".repeat(64), toAddress: ADDR2 }), xfer({ txHash: "2".repeat(64), blockTime: at("09:50") }), xfer({ txHash: "3".repeat(64), amountUsdt: "77", blockTime: new Date("2026-12-02T10:01:00Z") }), xfer({ txHash: "4".repeat(64) })]);
    expect(await shown()).toEqual(["4"]);
  });

  describe("late payments", () => {
    const days = (n: number) => new Date(t0.getTime() + n * 86_400_000);
    const pay = (amountUsdt: string, blockTime: Date) => saveIncomingTransfers(db, "trc20", [xfer({ txHash: randomBytes(32).toString("hex"), amountUsdt, blockTime })]);

    it("keeps one for an unpaid order visible for 30 days, and suggests that order", async () => {
      const o = await mk("1000");
      await expireDueOrders(db, days(1));
      await pay(o.quote.usdtToSend, days(29));
      expect(await countNewTransfers(db)).toBe(1);
      expect((await suggestOrders(db, await only())).matches.map((x) => x.reference)).toEqual([o.reference]);
      expect(await recordTransferDeposit(db, (await only()).id, o.reference, "op", { now: days(29.5) })).toBe("REQUOTE_REQUIRED");
    });

    it("allows for an exchange that rounded the amount or took its fee from it", async () => {
      const o = await mk("1000");
      await expireDueOrders(db, days(1));
      await pay("999", days(3));
      expect(await countNewTransfers(db)).toBe(1);
      expect((await suggestOrders(db, await only())).others.map((x) => x.reference)).toEqual([o.reference]);
    });

    it("still leaves out the wallet's other income: another amount, a paid order, or after 30 days", async () => {
      const o = await mk("1000");
      await expireDueOrders(db, days(1));
      await pay("900", days(3));
      await pay("1001", days(3));
      await pay(o.quote.usdtToSend, days(31));
      expect(await countNewTransfers(db)).toBe(0);
      await db.update(orders).set({ status: "COMPLETED" }).where(eq(orders.reference, o.reference));
      await pay(o.quote.usdtToSend, days(3));
      expect(await countNewTransfers(db)).toBe(0);
    });

    it("the exact amount is offered even when many newer orders exist", async () => {
      const o = await mk("1000");
      for (let i = 0; i < 25; i++) await mk("500");
      await pay(o.quote.usdtToSend, at("10:03"));
      expect((await suggestOrders(db, await only())).matches.map((x) => x.reference)).toEqual([o.reference]);
    });
  });

  it("keeps a wrong amount and a payment on a cancelled order visible: that is a customer's money", async () => {
    const o = await mk("1000");
    await db.update(orders).set({ status: "CANCELLED" }).where(eq(orders.reference, o.reference));
    await saveIncomingTransfers(db, "trc20", [xfer({ amountUsdt: "999" })]);
    expect(await countNewTransfers(db)).toBe(1);
  });
});

describe("suggestOrders", () => {
  it("suggests the order with the same amount, and lists the rest", async () => {
    const o1 = await mk("1000");
    const o2 = await mk("500");
    await saveIncomingTransfers(db, "trc20", [xfer({ amountUsdt: o1.quote.usdtToSend })]);
    const s = await suggestOrders(db, await only());
    expect(s.matches.map((o) => o.reference)).toEqual([o1.reference]);
    expect(s.others.map((o) => o.reference)).toEqual([o2.reference]);
    expect(s.matches[0]).toMatchObject({ status: "PENDING_DEPOSIT", usdtToSend: new Decimal(o1.quote.usdtToSend).toFixed(8), customerName: "Jane Visitor" });
  });

  it("does not suggest orders on another address or network", async () => {
    await db.update(networks).set({ enabled: true, depositAddress: BSC }).where(eq(networks.id, "bep20"));
    const bep = await mk("1000", "bep20");
    const old = await mk("1000");
    await db.update(networks).set({ depositAddress: ADDR2 }).where(eq(networks.id, "trc20"));
    const cur = await mk("1000");
    await saveIncomingTransfers(db, "trc20", [xfer({ toAddress: ADDR2 })]);
    const s = await suggestOrders(db, await only());
    expect([...s.matches, ...s.others].map((o) => o.reference)).toEqual([cur.reference]);
    expect([...s.matches, ...s.others].map((o) => o.reference)).not.toContain(bep.reference);
    expect([...s.matches, ...s.others].map((o) => o.reference)).not.toContain(old.reference);
  });

  it("only offers open or expired orders created around the transfer", async () => {
    const o1 = await mk("1000");
    await db.update(orders).set({ status: "COMPLETED" }).where(eq(orders.reference, o1.reference));
    const o2 = await mk("1000");
    await db.update(orders).set({ status: "EXPIRED" }).where(eq(orders.reference, o2.reference));
    const amountUsdt = o2.quote.usdtToSend;
    await saveIncomingTransfers(db, "trc20", [xfer({ amountUsdt, blockTime: at("09:58") }), xfer({ amountUsdt, txHash: "d".repeat(64), blockTime: at("10:03") })]);
    const [late, early] = [(await listIncomingTransfers(db, {}))[0]!, (await listIncomingTransfers(db, {}))[1]!];
    // block 09:58 is more than a minute before the order existed (10:00)
    expect((await suggestOrders(db, early)).matches).toHaveLength(0);
    expect((await suggestOrders(db, late)).matches.map((o) => o.reference)).toEqual([o2.reference]);
  });
});

describe("recordTransferDeposit", () => {
  it("records a transfer with the chain time, so a late click keeps the rate", async () => {
    const o = await mk("1000");
    await saveIncomingTransfers(db, "trc20", [xfer()]);
    const tr = await only();
    // 10:10 is past the quote (10:05) and the 3 minute grace, but the waiting transfer holds the order
    expect(await expireDueOrders(db, at("10:10"))).toBe(0);
    expect(await recordTransferDeposit(db, tr.id, o.reference, "op", { now: at("10:10"), rateIdr: "16500" })).toBe("DEPOSIT_RECEIVED");
    const done = await getIncomingTransfer(db, tr.id);
    expect(done).toMatchObject({ status: "RECORDED", orderId: expect.any(String), handledBy: "op", handledAt: at("10:10") });
    const [row] = await db.select().from(orders).where(eq(orders.reference, o.reference));
    expect(row).toMatchObject({ depositTxHash: "ab" + "c".repeat(62), status: "DEPOSIT_RECEIVED", depositReceivedUsdt: "1000.00000000" });
    expect(done!.orderId).toBe(row!.id);
    const [a] = await db.select().from(auditLog).where(eq(auditLog.action, "deposit.record"));
    expect(a).toMatchObject({ actor: "op", target: o.reference });
  });

  it("refuses an order on another address", async () => {
    await db.update(networks).set({ enabled: true, depositAddress: BSC }).where(eq(networks.id, "bep20"));
    const bep = await mk("1000", "bep20");
    await saveIncomingTransfers(db, "trc20", [xfer()]);
    const tr = await only();
    expect(await code(recordTransferDeposit(db, tr.id, bep.reference, "op", { now: at("10:04") }))).toBe("INVALID_INPUT");
    expect(await code(recordTransferDeposit(db, tr.id, "LX-NOPE0-NOPE0", "op", { now: at("10:04") }))).toBe("NOT_FOUND");
    expect(await code(recordTransferDeposit(db, "00000000-0000-0000-0000-000000000000", bep.reference, "op"))).toBe("NOT_FOUND");
    expect((await getIncomingTransfer(db, tr.id))!.status).toBe("NEW");
  });

  it("a rolled-back record leaves the transfer NEW", async () => {
    const o = await mk("1000");
    await db.update(orders).set({ status: "COMPLETED" }).where(eq(orders.reference, o.reference));
    await saveIncomingTransfers(db, "trc20", [xfer()]);
    const tr = await only();
    expect(await code(recordTransferDeposit(db, tr.id, o.reference, "op", { now: at("10:04") }))).toBe("INVALID_TRANSITION");
    expect((await getIncomingTransfer(db, tr.id))!).toMatchObject({ status: "NEW", orderId: null });
  });

  it("a transfer is recorded once", async () => {
    const o1 = await mk("1000");
    const o2 = await mk("500");
    await saveIncomingTransfers(db, "trc20", [xfer()]);
    const tr = await only();
    const r = await Promise.allSettled([recordTransferDeposit(db, tr.id, o1.reference, "a", { now: at("10:04") }), recordTransferDeposit(db, tr.id, o2.reference, "b", { now: at("10:04") })]);
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    const lost = r.find((x) => x.status === "rejected") as PromiseRejectedResult;
    expect(lost.reason).toBeInstanceOf(OrderError);
    expect((lost.reason as OrderError).code).toBe("CONFLICT");
    const winner = r[0]!.status === "fulfilled" ? o1 : o2;
    const [w] = await db.select().from(orders).where(eq(orders.reference, winner.reference));
    expect((await getIncomingTransfer(db, tr.id))!.orderId).toBe(w!.id);
  });
});

describe("dismissTransfer", () => {
  it("needs a reason and only works on NEW", async () => {
    const o = await mk("1000");
    await saveIncomingTransfers(db, "trc20", [xfer()]);
    const tr = await only();
    expect(await code(dismissTransfer(db, tr.id, "op", "  "))).toBe("INVALID_INPUT");
    expect(await code(dismissTransfer(db, tr.id, "op", ""))).toBe("INVALID_INPUT");
    expect(await code(dismissTransfer(db, "00000000-0000-0000-0000-000000000000", "op", "test deposit by owner"))).toBe("NOT_FOUND");
    await dismissTransfer(db, tr.id, "op", "test deposit by owner", at("10:04"));
    expect(await getIncomingTransfer(db, tr.id)).toMatchObject({ status: "DISMISSED", note: "test deposit by owner", handledBy: "op", handledAt: at("10:04") });
    expect(await code(dismissTransfer(db, tr.id, "op", "test deposit by owner"))).toBe("CONFLICT");
    expect(await code(recordTransferDeposit(db, tr.id, o.reference, "op", { now: at("10:04") }))).toBe("CONFLICT");
    const [a] = await db.select().from(auditLog).where(eq(auditLog.action, "deposit.dismiss"));
    expect(a).toMatchObject({ actor: "op", target: tr.id });
  });
});

describe("reopenTransfer", () => {
  it("needs a reason and only works on DISMISSED; the dismissal note stays visible", async () => {
    const o = await mk("1000");
    await saveIncomingTransfers(db, "trc20", [xfer()]);
    const tr = await only();
    expect(await code(reopenTransfer(db, tr.id, "op", "customer paid after all"))).toBe("CONFLICT"); // still NEW
    await dismissTransfer(db, tr.id, "op", "test deposit by owner", at("10:04"));
    expect(await code(reopenTransfer(db, tr.id, "op", "  "))).toBe("INVALID_INPUT");
    expect(await code(reopenTransfer(db, tr.id, "op", "ok"))).toBe("INVALID_INPUT");
    expect(await code(reopenTransfer(db, "00000000-0000-0000-0000-000000000000", "op", "customer paid after all"))).toBe("NOT_FOUND");
    expect((await getIncomingTransfer(db, tr.id))!.status).toBe("DISMISSED");
    await reopenTransfer(db, tr.id, "boss", "  customer paid after all ", at("10:20"));
    expect(await getIncomingTransfer(db, tr.id)).toMatchObject({ status: "NEW", note: "reopened: customer paid after all (was: test deposit by owner)", handledBy: null, handledAt: null, orderId: null });
    const [a] = await db.select().from(auditLog).where(eq(auditLog.action, "deposit.reopen"));
    expect(a).toMatchObject({ actor: "boss", target: tr.id });
    expect(await code(reopenTransfer(db, tr.id, "op", "customer paid after all"))).toBe("CONFLICT"); // NEW again
    await recordTransferDeposit(db, tr.id, o.reference, "op", { now: at("10:21") });
    expect(await code(reopenTransfer(db, tr.id, "op", "customer paid after all"))).toBe("CONFLICT"); // RECORDED
  });

  it("after a reopen the transfer can be recorded to an order", async () => {
    const o = await mk("1000");
    await saveIncomingTransfers(db, "trc20", [xfer()]);
    const tr = await only();
    await dismissTransfer(db, tr.id, "op", "looked like our own top-up");
    await reopenTransfer(db, tr.id, "op", "it was the customer's payment");
    expect(await recordTransferDeposit(db, tr.id, o.reference, "op", { now: at("10:04") })).toBe("DEPOSIT_RECEIVED");
    expect(await getIncomingTransfer(db, tr.id)).toMatchObject({ status: "RECORDED", handledBy: "op", handledAt: at("10:04") });
  });
});

describe("expiry hold", () => {
  it("holds the order again once a dismissed transfer is reopened", async () => {
    await mk("1000");
    await saveIncomingTransfers(db, "trc20", [xfer()]);
    const tr = await only();
    await dismissTransfer(db, tr.id, "op", "test deposit by owner");
    await reopenTransfer(db, tr.id, "op", "customer paid after all");
    expect(await expireDueOrders(db, at("10:30"))).toBe(0);
  });

  it("an order does not expire while a NEW transfer in its window waits", async () => {
    await mk("1000");
    await saveIncomingTransfers(db, "trc20", [xfer()]);
    expect(await expireDueOrders(db, at("10:30"))).toBe(0);
    await dismissTransfer(db, (await only()).id, "op", "test deposit by owner");
    expect(await expireDueOrders(db, at("10:31"))).toBe(1);
  });

  it("a transfer outside the window or to another address does not hold it", async () => {
    await mk("1000");
    await saveIncomingTransfers(db, "trc20", [xfer({ blockTime: at("10:06") }), xfer({ txHash: "e".repeat(64), toAddress: ADDR2 })]);
    expect(await expireDueOrders(db, at("10:30"))).toBe(1);
  });
});

describe("watchTargets", () => {
  it("keeps the old address of open orders", async () => {
    await mk("1000");
    await db.update(networks).set({ depositAddress: ADDR2 }).where(eq(networks.id, "trc20"));
    const old = new Date(t0.getTime() - 31 * 86_400_000);
    await createOrder(db, deps(() => old), input); // on ADDR2, 31 days old: adds nothing beyond the current address
    await db.update(networks).set({ depositAddress: "TThird0000000000000000000000000000" }).where(eq(networks.id, "trc20"));
    await createOrder(db, deps(() => old), input);
    const done = await mk("1000");
    await db.update(orders).set({ status: "COMPLETED" }).where(eq(orders.reference, done.reference));
    await db.update(networks).set({ depositAddress: ADDR2 }).where(eq(networks.id, "trc20"));
    const t = await watchTargets(db, t0);
    expect(t.map((x) => `${x.networkId}:${x.address}`).sort()).toEqual([`trc20:${ADDR}`, `trc20:${ADDR2}`].sort());
    expect(t[0]).toMatchObject({ standard: "TRC-20", minConfirmations: 20 });
  });

  it("skips disabled networks without open orders and non-watched standards", async () => {
    await db.update(networks).set({ depositAddress: BSC }).where(eq(networks.id, "bep20"));
    expect((await watchTargets(db, t0)).map((x) => x.networkId)).toEqual(["trc20"]);
    await db.update(networks).set({ enabled: true }).where(eq(networks.id, "bep20"));
    expect((await watchTargets(db, t0)).map((x) => x.networkId).sort()).toEqual(["bep20", "trc20"]);
    await db.update(networks).set({ standard: "ERC-20" }).where(eq(networks.id, "bep20"));
    expect((await watchTargets(db, t0)).map((x) => x.networkId)).toEqual(["trc20"]);
  });
});

describe("watch state", () => {
  it("upserts and lists", async () => {
    expect(await getWatchState(db, "trc20", ADDR)).toBeNull();
    await setWatchState(db, "trc20", ADDR, { state: "watching", lastOkAt: at("10:00"), scannedToBlock: 5 });
    await setWatchState(db, "trc20", ADDR, { state: "error", lastError: "node down" });
    const list = await listWatchStates(db);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ networkId: "trc20", address: ADDR, state: "error", lastError: "node down", lastOkAt: at("10:00") });
    expect(await getWatchState(db, "trc20", ADDR)).toMatchObject({ scannedToBlock: 5 });
    await setWatchState(db, "trc20", ADDR, { state: "watching", lastError: null });
    expect(await getWatchState(db, "trc20", ADDR)).toMatchObject({ state: "watching", lastError: null, scannedToBlock: 5 });
  });
});
