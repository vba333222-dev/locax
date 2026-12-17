import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ensureCustomer } from "./balance";
import type { Db } from "./client";
import { notifyCustomers } from "./customer-notify";
import { MailRefused, type Mail } from "./mail";
import { createOrder, expireDueOrders, recordDeposit, requoteOrder, transitionOrder, type CreateOrderInput, type OrderDeps } from "./orders";
import { customers, networks, orderEvents, orders } from "./schema";
import { seed } from "./seed";
import { setSetting } from "./settings";
import { createTestDb } from "./testing";

const ADDR = "TXyzExampleAddressForTestsOnly000000000";
const at = (hhmm: string) => new Date(`2026-12-01T${hhmm}:00Z`);
const deps: OrderDeps = { getRate: async () => ({ status: "ok", rate: "16500", source: "indodax", transport: "ws", basis: "bid", ageMs: 800, staleMs: 30_000 }), ordersHardEnabled: true, encryptionKey: randomBytes(32), now: () => at("10:00") };
const mk = (over: Partial<CreateOrderInput> = {}) => createOrder(db, deps, { usdt: "1000", networkId: "trc20", payoutMethod: "bank", customerName: "Jane <b>Visitor</b>", customerContact: "jane@example.com", payoutDetails: { bank: "BCA", account: "1234567890" }, ...over });
const pay = (reference: string, amountUsdt: string, when = at("10:02")) => recordDeposit(db, reference, { txHash: randomBytes(32).toString("hex"), amountUsdt, actor: "op" }, when);

let db: Db;
let close: () => Promise<void>;
let sent: Mail[];
const send = async (m: Mail) => void sent.push(m);
const run = (now = at("10:01"), fn = send) => notifyCustomers(db, fn, now);

beforeAll(async () => {
  ({ db, close } = await createTestDb());
});
afterAll(() => close());
beforeEach(async () => {
  sent = [];
  await db.delete(orderEvents);
  await db.delete(orders);
  await db.delete(customers);
  await seed(db);
  await db.update(networks).set({ enabled: true, depositAddress: ADDR }).where(eq(networks.id, "trc20"));
  await setSetting(db, "orders_enabled", true, "test");
});

describe("customer emails", () => {
  it("order received: once, with the exact amount and the order page, never the deposit address or bank details", async () => {
    const o = await mk();
    expect(await run()).toBe(1);
    expect(await run()).toBe(0);
    const m = sent[0]!;
    expect(m).toMatchObject({ to: "jane@example.com", replyTo: "sales@loca.exchange", subject: `LocaX order ${o.reference} received` });
    for (const body of [m.text, m.html!]) {
      expect(body).toContain(`${Number(o.quote.usdtToSend)} USDT`);
      expect(body).toContain(`https://loca.exchange/en/order/${o.reference}`);
      expect(body).toContain("01 Dec 2026, 18:05 Bali time");
      expect(body).not.toContain(ADDR);
      expect(body).not.toContain("1234567890");
    }
  });

  it("then USDT received, then payout completed; the steps between send nothing", async () => {
    const o = await mk();
    await run();
    await pay(o.reference, o.quote.usdtToSend);
    expect(await run()).toBe(1);
    expect(sent[1]!.subject).toBe(`USDT received for LocaX order ${o.reference}`);
    expect(sent[1]!.text).toContain(`${Number(o.quote.usdtToSend)} USDT`);
    for (const s of ["UNDER_REVIEW", "APPROVED", "PAYING_OUT"] as const) await transitionOrder(db, o.reference, s, "op");
    expect(await run()).toBe(0);
    await transitionOrder(db, o.reference, "COMPLETED", "op");
    expect(await run()).toBe(1);
    expect(sent[2]!.subject).toBe(`LocaX order ${o.reference} is paid out`);
    expect(sent[2]!.text).toContain("Rp 16,021,500");
    expect(new Set(sent.map((m) => m.key)).size).toBe(3);
  });

  it("a late payment says a new quote is coming; the requote itself sends nothing more", async () => {
    const o = await mk();
    await run();
    await expireDueOrders(db, at("10:09"));
    await pay(o.reference, o.quote.usdtToSend, at("10:30"));
    expect(await run(at("10:31"))).toBe(1);
    expect(sent[1]!.text).toContain("after the quote ended");
    await requoteOrder(db, deps, o.reference, "op");
    expect(await run(at("10:32"))).toBe(0);
  });

  it("does not ask for money once the quote has ended or the order was cancelled", async () => {
    await mk();
    expect(await run(at("10:06"))).toBe(0);
    const o = await mk();
    await transitionOrder(db, o.reference, "CANCELLED", "customer");
    expect(await run()).toBe(0);
    expect(sent).toHaveLength(0);
  });

  it("a WhatsApp contact gets the account's email when signed in, and nothing otherwise", async () => {
    const c = await ensureCustomer(db, "user_1", "account@example.com");
    await mk({ customerContact: "+62 812 3456 789", customerId: c.id });
    await mk({ customerContact: "+62 812 3456 789" });
    expect(await run()).toBe(1);
    expect(sent[0]!.to).toBe("account@example.com");
    expect(await run()).toBe(0);
  });

  it("a refused address is skipped for good and does not hold up other customers", async () => {
    await mk({ customerContact: "typo@example.invalid" });
    await mk();
    expect(await run(at("10:01"), async (m) => { if (m.to.startsWith("typo")) throw new MailRefused("resend: 422"); sent.push(m); })).toBe(1);
    expect(sent[0]!.to).toBe("jane@example.com");
    expect(await run()).toBe(0);
  });

  it("any other failure is retried with the same key", async () => {
    await mk();
    const keys: string[] = [];
    await expect(run(at("10:01"), async (m) => { keys.push(m.key); throw new Error("resend down"); })).rejects.toThrow("resend down");
    expect(await run()).toBe(1);
    expect(sent[0]!.key).toBe(keys[0]);
  });
});
