import { randomBytes } from "node:crypto";
import { asc, eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { audit, createAdmin, login, MAX_FAILED } from "./admin";
import { adjustBalance, ensureCustomer } from "./balance";
import type { Db } from "./client";
import { dismissTransfer, listIncomingTransfers, recordTransferDeposit, saveIncomingTransfers } from "./deposits";
import type { Mail } from "./mail";
import { notifyOps } from "./ops-notify";
import { createOrder, expireDueOrders, transitionOrder, type OrderDeps } from "./orders";
import { adminSessions, adminUsers, auditLog, balanceEntries, customers, incomingTransfers, networks, orderEvents, orders } from "./schema";
import { seed } from "./seed";
import { setSetting } from "./settings";
import { createTestDb } from "./testing";

const key = randomBytes(32);
const from = { ip: "203.0.113.7", device: "Firefox on Ubuntu" };
const ADDR = "TXyzExampleAddressForTestsOnly000000000";
const PASSWORD = "a-long-test-password";
const signIn = (password = PASSWORD) => login(db, { email: "owner@locax.test", password, requireTotp: false, key, from });

let db: Db;
let close: () => Promise<void>;
let sent: Mail[];
const send = async (m: Mail) => void sent.push(m);

beforeAll(async () => {
  ({ db, close } = await createTestDb());
});
afterAll(() => close());
beforeEach(async () => {
  sent = [];
  await db.delete(adminSessions);
  await db.delete(adminUsers);
  await db.delete(balanceEntries);
  await db.delete(incomingTransfers);
  await db.delete(orderEvents);
  await db.delete(orders);
  await db.delete(customers);
  await createAdmin(db, { email: "owner@locax.test", password: PASSWORD, role: "owner" });
  await seed(db);
  await db.update(networks).set({ enabled: true, depositAddress: ADDR }).where(eq(networks.id, "trc20"));
  await setSetting(db, "orders_enabled", true, "test");
  await db.delete(auditLog);
});

describe("admin sign-in alerts", () => {
  it("emails each sign-in once, with who, when, from which address and device", async () => {
    expect((await signIn()).ok).toBe(true);
    expect(await notifyOps(db, send, "ops@example.com")).toBe(1);
    expect(await notifyOps(db, send, "ops@example.com")).toBe(0);
    expect(sent[0]).toMatchObject({ to: "ops@example.com", subject: "LocaX Admin sign-in: owner@locax.test" });
    expect(sent[0]!.text).toContain("IP address: 203.0.113.7");
    expect(sent[0]!.text).toContain("Device: Firefox on Ubuntu");
    expect(sent[0]!.text).toMatch(/Time: \d\d \w{3} \d{4}, \d\d:\d\d WITA/);
    expect(sent[0]!.text).toContain("If this was not you");
  });

  it("emails a lockout, but not single wrong tries", async () => {
    await signIn("wrong");
    expect(await notifyOps(db, send, "ops@example.com")).toBe(0);
    for (let i = 1; i < MAX_FAILED; i++) await signIn("wrong");
    expect(await notifyOps(db, send, "ops@example.com")).toBe(1);
    expect(sent[0]!.subject).toBe("LocaX Admin LOCKED: owner@locax.test");
    expect(sent[0]!.text).toContain("IP address: 203.0.113.7");
  });

  it("every failed try is in the audit log with its address, also for an unknown account", async () => {
    await signIn("wrong");
    await login(db, { email: "nobody@locax.test", password: "x", requireTotp: false, key, from });
    const rows = await db.select().from(auditLog).orderBy(asc(auditLog.id));
    expect(rows.filter((r) => r.action === "login.fail").map((r) => r.detail)).toEqual([{ reason: "bad password", ...from }, { reason: "unknown user", ...from }]);
  });

  it("a failed send is retried with the same key", async () => {
    await signIn();
    const keys: string[] = [];
    await expect(notifyOps(db, async (m) => { keys.push(m.key); throw new Error("resend down"); }, "ops@example.com")).rejects.toThrow("resend down");
    expect(await notifyOps(db, send, "ops@example.com")).toBe(1);
    expect(sent[0]!.key).toBe(keys[0]);
  });
});

describe("independent copy of what staff did", () => {
  const t0 = new Date("2026-12-01T10:00:00Z");
  const deps: OrderDeps = { getRate: async () => ({ status: "ok", rate: "16500", source: "indodax", transport: "ws", basis: "bid", ageMs: 800, staleMs: 30_000 }), ordersHardEnabled: true, encryptionKey: key, now: () => t0 };
  const mk = () => createOrder(db, deps, { usdt: "1000", networkId: "trc20", payoutMethod: "bank", customerName: "Jane Visitor", customerContact: "jane@example.com", payoutDetails: { bankName: "BCA", accountNumber: "1234567890" } });
  const pay = async (amountUsdt: string) => {
    await saveIncomingTransfers(db, "trc20", [{ txHash: "ab".repeat(32), logIndex: 0, fromAddress: "TSender", toAddress: ADDR, amountUsdt, rawValue: "1", decimals: 6, blockTime: new Date(t0.getTime() + 60_000), blockNumber: 1 }]);
    return (await listIncomingTransfers(db, {}))[0]!;
  };
  const run = () => notifyOps(db, send, "ops@example.com");

  it("one email per order staff changed: all figures, the chain's own transfer, and who did each step; never bank details", async () => {
    const o = await mk();
    expect(await run()).toBe(0); // the owner's order email, copied, already covers a new order
    const t = await pay(o.quote.usdtToSend);
    await recordTransferDeposit(db, t.id, o.reference, "ops@locax.test", { now: new Date(t0.getTime() + 120_000) });
    for (const s of ["UNDER_REVIEW", "APPROVED", "PAYING_OUT"] as const) await transitionOrder(db, o.reference, s, "ops@locax.test");
    await transitionOrder(db, o.reference, "COMPLETED", "owner@locax.test", "BCA ref 991");
    expect(await run()).toBe(1);
    expect(await run()).toBe(0);
    const m = sent[0]!;
    expect(m.subject).toBe(`LocaX record ${o.reference}: COMPLETED`);
    for (const line of ["Customer: Jane Visitor, jane@example.com", `Received (as recorded): ${Number(o.quote.usdtToSend)} USDT`, `On the chain: ${Number(o.quote.usdtToSend)} USDT from TSender`, "ab".repeat(32), "Payout: Rp 16,021,500 (bank)", "Service fee: Rp 330,000", "PENDING_DEPOSIT -> DEPOSIT_RECEIVED, by ops@locax.test", "PAYING_OUT -> COMPLETED, by owner@locax.test: BCA ref 991"])
      expect(m.text).toContain(line);
    expect(m.text).not.toContain("1234567890");
  });

  it("warns when an order moves on without any transfer from the chain", async () => {
    const o = await mk();
    await transitionOrder(db, o.reference, "DEPOSIT_RECEIVED", "ops@locax.test");
    await run();
    expect(sent[0]!.text).toContain("On the chain: NO TRANSFER LINKED");
  });

  it("says nothing about what customers and the system do by themselves", async () => {
    const o = await mk();
    await transitionOrder(db, o.reference, "CANCELLED", "customer");
    await mk();
    await expireDueOrders(db, new Date(t0.getTime() + 3_600_000));
    expect(await run()).toBe(0);
  });

  it("one email for the other changes of a run, saying what each was about", async () => {
    const c = await ensureCustomer(db, "user_1", "carl@example.com");
    await adjustBalance(db, c.id, "50000", "goodwill", "finance@locax.test");
    const t = await pay("77");
    await dismissTransfer(db, t.id, "ops@locax.test", "our own top-up");
    await audit(db, "ops@locax.test", "payout.reveal", "LX-1"); // reading changes nothing
    expect(await run()).toBe(1);
    expect(await run()).toBe(0);
    expect(sent[0]!.subject).toBe("LocaX changes: balance.adjust, deposit.dismiss");
    for (const part of ["by finance@locax.test", "carl@example.com", '"amountIdr":"50000"', "by ops@locax.test", "77 USDT from TSender", "our own top-up"]) expect(sent[0]!.text).toContain(part);
  });

  it("a changed deposit address stands out: every later customer would pay to it", async () => {
    await audit(db, "owner@locax.test", "network.update", "trc20", { addressChanged: true, from: ADDR, to: "TOther" });
    await run();
    expect(sent[0]!.subject).toBe("IMPORTANT: LocaX deposit address changed (trc20)");
    expect(sent[0]!.text).toContain("TOther");
  });
});
