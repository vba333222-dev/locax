import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing";
import type { Db } from "./client";
import { saveIncomingTransfers, type ChainTransfer } from "./deposits";
import { createOrder, type OrderDeps } from "./orders";
import { notifyOwner, resendSender, type OwnerEmail } from "./owner-notify";
import { incomingTransfers, networks, orderEvents, orders } from "./schema";
import { seed } from "./seed";
import { setSetting } from "./settings";

const ADDR = "TXyzExampleAddressForTestsOnly000000000";
const at = (hhmm: string) => new Date(`2026-12-01T${hhmm}:00Z`);
const deps: OrderDeps = { getRate: async () => ({ status: "ok", rate: "16500", source: "indodax", transport: "ws", basis: "bid", ageMs: 800, staleMs: 30_000 }), ordersHardEnabled: true, encryptionKey: randomBytes(32), now: () => at("10:00") };
const mk = () => createOrder(db, deps, { usdt: "1000", networkId: "trc20", payoutMethod: "bank", customerName: "Jane Visitor", customerContact: "jane@example.com", payoutDetails: { bank: "BCA", account: "1234567890" } });
const xfer = (over: Partial<ChainTransfer> = {}): ChainTransfer => ({ txHash: "ab" + "c".repeat(62), logIndex: 0, fromAddress: "TSender", toAddress: ADDR, amountUsdt: "1000", rawValue: "1000000000", decimals: 6, blockTime: at("10:03"), blockNumber: 100, ...over });

let db: Db;
let close: () => Promise<void>;
let sent: OwnerEmail[];
const send = async (m: OwnerEmail) => void sent.push(m);

beforeAll(async () => {
  ({ db, close } = await createTestDb());
});
afterAll(() => close());
beforeEach(async () => {
  sent = [];
  await db.delete(incomingTransfers);
  await db.delete(orderEvents);
  await db.delete(orders);
  await seed(db);
  await db.update(networks).set({ enabled: true, depositAddress: ADDR }).where(eq(networks.id, "trc20"));
  await setSetting(db, "orders_enabled", true, "test");
});

describe("owner notifications", () => {
  it("emails a new order once, with the customer's name and contact but never the bank details", async () => {
    const o = await mk();
    expect(await notifyOwner(db, send)).toBe(1);
    expect(await notifyOwner(db, send)).toBe(0);
    expect(sent).toHaveLength(1);
    expect(sent[0]!.subject).toContain(o.reference);
    expect(sent[0]!.text).toContain("Jane Visitor");
    expect(sent[0]!.text).toContain(`https://control.loca.exchange/admin/orders/${o.reference}`);
    expect(sent[0]!.text).toContain("jane@example.com");
    expect(sent[0]!.text).not.toContain("1234567890");
  });

  it("emails an incoming transfer once, with the sending wallet and the one order it matches", async () => {
    const o = await mk();
    await notifyOwner(db, send);
    sent = [];
    await saveIncomingTransfers(db, "trc20", [xfer({ amountUsdt: o.quote.usdtToSend })]);
    expect(await notifyOwner(db, send)).toBe(1);
    expect(await notifyOwner(db, send)).toBe(0);
    expect(sent[0]!.subject).toContain("USDT received");
    expect(sent[0]!.text).toContain("Sent from wallet: TSender");
    expect(sent[0]!.text).toContain("MATCH: one open order has exactly this amount");
    expect(sent[0]!.text).toContain(`${o.reference}: Jane Visitor, jane@example.com, ${Number(o.quote.usdtToSend)} USDT`);
    expect(sent[0]!.text).toContain("01 Dec 2026, 18:03 WITA");
  });

  const transferMail = async (amountUsdt: string) => {
    await saveIncomingTransfers(db, "trc20", [xfer({ amountUsdt })]);
    await notifyOwner(db, send);
    return sent.at(-1)!;
  };

  it("warns when two customers' orders have the same amount, and lists both", async () => {
    const [a, b] = [await mk(), await mk()];
    const m = await transferMail(a.quote.usdtToSend);
    expect(m.subject).toMatch(/^CHECK/);
    expect(m.text).toContain("CHECK: 2 open orders have this same amount");
    expect(m.text).toContain(a.reference);
    expect(m.text).toContain(b.reference);
  });

  it("warns when the amount differs from the open orders, and lists them", async () => {
    const o = await mk();
    const m = await transferMail("77.5");
    expect(m.subject).toBe("CHECK: USDT received: 77.5 USDT");
    expect(m.text).toContain("CHECK: no open order has this amount");
    expect(m.text).toContain(o.reference);
  });

  it("stays silent on a wallet transfer that has no LocaX order", async () => {
    await saveIncomingTransfers(db, "trc20", [xfer()]);
    expect(await notifyOwner(db, send)).toBe(0);
  });

  it("stays silent on dust transfers", async () => {
    await mk();
    await notifyOwner(db, send);
    await saveIncomingTransfers(db, "trc20", [xfer({ amountUsdt: "0" }), xfer({ logIndex: 1, amountUsdt: "0.99" })]);
    expect(await notifyOwner(db, send)).toBe(0);
  });

  it("a failed send is retried on the next run with the same key", async () => {
    await mk();
    const keys: string[] = [];
    await expect(notifyOwner(db, async (m) => { keys.push(m.key); throw new Error("resend down"); })).rejects.toThrow("resend down");
    expect(await notifyOwner(db, send)).toBe(1);
    expect(sent[0]!.key).toBe(keys[0]);
  });
});

describe("resendSender", () => {
  const mail: OwnerEmail = { key: "order/1", subject: "s", text: "t" };
  const answer = (status: number, body: unknown) => {
    const calls: [string, RequestInit][] = [];
    const fetchFn = (async (url: string, init: RequestInit) => { calls.push([url, init]); return new Response(JSON.stringify(body), { status }); }) as unknown as typeof fetch;
    return { calls, send: resendSender("re_test", "LocaX <login@loca.exchange>", fetchFn) };
  };

  it("sends to the owner's inbox with the idempotency key", async () => {
    const r = answer(200, { id: "x" });
    await r.send(mail);
    const [url, init] = r.calls[0]!;
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers).toMatchObject({ authorization: "Bearer re_test", "idempotency-key": "order/1" });
    expect(JSON.parse(init.body as string)).toEqual({ from: "LocaX <login@loca.exchange>", to: ["sales@loca.exchange"], subject: "s", text: "t" });
  });

  it("throws on a refusal, so the row stays unsent", async () => {
    await expect(answer(429, { name: "rate_limit_exceeded" }).send(mail)).rejects.toThrow("resend: 429 rate_limit_exceeded");
  });

  it("counts an email Resend already accepted under this key as sent, even if its text changed since", async () => {
    await expect(answer(409, { name: "invalid_idempotent_request" }).send(mail)).resolves.toBeUndefined();
  });
});
