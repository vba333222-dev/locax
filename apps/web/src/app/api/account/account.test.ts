import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { adjustBalance, ensureCustomer, getBalance, networks, orders, setSetting, seed, type Db } from "@locax/db";
import { createTestDb } from "@locax/db/testing";

const state: { db: Db | null; on: boolean; customer: { id: string; email: string; clerkUserId: string } | null } = { db: null, on: true, customer: null };
vi.mock("@/lib/server/customer", () => ({ accountsEnabled: () => state.on, currentCustomer: async () => state.customer }));
vi.mock("@/lib/server/app", async (orig) => ({ ...(await orig<typeof import("@/lib/server/app")>()), getDb: () => state.db }));

const { GET } = await import("./route");
const { POST: withdraw } = await import("./withdrawals/route");
const { PATCH: saveProfile } = await import("./profile/route");
const { POST: order } = await import("../orders/route");
const { GET: config } = await import("../config/route");

let close: () => Promise<void>;
const H = { origin: "http://localhost", host: "localhost", "content-type": "application/json" };
const req = (url: string, body?: unknown) => new Request(`http://localhost${url}`, body === undefined ? { headers: H } : { method: "POST", headers: H, body: JSON.stringify(body) });
const atm = { usdt: "1000", networkId: "trc20", customerName: "Jane Visitor", customerContact: "jane@example.com", payoutMethod: "atm", payoutDetails: { bank: "BCA", phoneNumber: "08123456789", acceptsTerms: true } };
const gopay = { amountIdr: "20000", method: "ewallet", details: { provider: "GoPay", phoneNumber: "08123456789", accountHolder: "Jane" } };

beforeAll(async () => {
  const t = await createTestDb();
  state.db = t.db;
  close = t.close;
  await seed(t.db);
  await t.db.update(networks).set({ enabled: true, depositAddress: "TXyzExampleAddressForTestsOnly000000000" }).where(eq(networks.id, "trc20"));
  await setSetting(t.db, "orders_enabled", true, "test");
  vi.stubEnv("RATE_MODE", "live");
  vi.stubEnv("ORDERS_ENABLED", "true");
  vi.stubEnv("DATA_ENCRYPTION_KEY", randomBytes(32).toString("base64"));
  vi.stubEnv("ORDERS_RATE_LIMIT_PER_MIN", "1000");
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ status: "ok", rate: "16500", source: "indodax", transport: "ws", basis: "bid", ageMs: 500, staleMs: 30000 })));
});
afterAll(() => close());
beforeEach(async () => {
  state.on = true;
  state.customer = { ...(await ensureCustomer(state.db!, `user_${randomBytes(4).toString("hex")}`, "jane@example.com")), clerkUserId: "u" };
});

describe("account API", () => {
  it("is not there while accounts are off, and needs a session", async () => {
    state.on = false;
    expect((await GET(req("/api/account"))).status).toBe(404);
    state.on = true;
    state.customer = null;
    expect((await GET(req("/api/account"))).status).toBe(401);
    expect((await withdraw(req("/api/account/withdrawals", gopay))).status).toBe(401);
  });
  it("returns the balance, history, orders and withdrawal minimum", async () => {
    await adjustBalance(state.db!, state.customer!.id, "12050", "goodwill", "owner@x");
    const r = await (await GET(req("/api/account"))).json();
    expect(r).toMatchObject({ email: "jane@example.com", balanceIdr: "12050", withdrawMinIdr: "10000", withdrawal: null, orders: [] });
    expect(r.entries[0]).toMatchObject({ kind: "adjustment", amountIdr: "12050" });
  });
  it("profile: empty at first, saved per field, bad fields named, cleared on empty", async () => {
    const patch = (body: unknown, headers: Record<string, string> = H) => saveProfile(new Request("http://localhost/api/account/profile", { method: "PATCH", headers, body: JSON.stringify(body) }));
    expect((await (await GET(req("/api/account"))).json()).profile).toEqual({ fullName: null, contactChannel: null, contact: null, country: null });
    const ok = await patch({ fullName: "Sarah Mitchell" });
    expect(ok.status).toBe(200);
    expect(await ok.json()).toMatchObject({ fullName: "Sarah Mitchell" });
    expect((await (await GET(req("/api/account"))).json()).profile.fullName).toBe("Sarah Mitchell");
    const bad = await patch({ country: "XX" });
    expect(bad.status).toBe(400);
    expect(await bad.json()).toMatchObject({ error: "INVALID_INPUT", detail: { fields: ["country"] } });
    expect(await (await patch({ fullName: "" })).json()).toMatchObject({ fullName: null });
    expect((await patch({ fullName: "Sarah" }, { host: "localhost", "content-type": "application/json" })).status).toBe(403);
    state.customer = null;
    expect((await patch({ fullName: "Sarah" })).status).toBe(401);
    state.on = false;
    expect((await patch({ fullName: "Sarah" })).status).toBe(404);
  });
  it("withdrawals: refused above the balance, held when accepted", async () => {
    const no = await withdraw(req("/api/account/withdrawals", gopay));
    expect(no.status).toBe(409);
    expect((await no.json()).error).toBe("INSUFFICIENT_BALANCE");
    await adjustBalance(state.db!, state.customer!.id, "50000", "seed", "o");
    expect((await withdraw(req("/api/account/withdrawals", gopay))).status).toBe(201);
    expect(await getBalance(state.db!, state.customer!.id)).toBe("30000");
    expect((await withdraw(req("/api/account/withdrawals", { ...gopay, method: "bank" }))).status).toBe(400);
  });
});

describe("orders with accounts", () => {
  it("a signed-out ATM order is refused with ACCOUNT_REQUIRED", async () => {
    state.customer = null;
    const r = await order(req("/api/orders", atm));
    expect(r.status).toBe(401);
    expect((await r.json()).error).toBe("ACCOUNT_REQUIRED");
  });
  it("a signed-in order belongs to the customer and can use the balance", async () => {
    await adjustBalance(state.db!, state.customer!.id, "12050", "seed", "o");
    const r = await order(req("/api/orders", { ...atm, useBalance: true }));
    expect(r.status).toBe(201);
    const o = await r.json();
    expect(o.balanceUsedIdr).toBe("12050");
    expect(o.atm.atmIdr).toMatch(/00000$/);
    const [row] = await state.db!.select().from(orders).where(eq(orders.reference, o.reference));
    expect(row!.customerId).toBe(state.customer!.id);
  });
  it("an order whose balance changed since the page opened is refused with the new amount", async () => {
    await adjustBalance(state.db!, state.customer!.id, "5000", "seed", "o");
    const r = await order(req("/api/orders", { ...atm, useBalance: true, expectedBalanceIdr: "9000" }));
    expect(r.status).toBe(409);
    expect(await r.json()).toMatchObject({ error: "BALANCE_CHANGED", detail: { balanceIdr: "5000" } });
  });
  it("config tells the calculator about accounts and the ATM note", async () => {
    const c = await (await config(req("/api/config"))).json();
    expect(c).toMatchObject({ accounts: true, atmNoteIdr: "100000", payoutMethods: { cash: true, bank: true, ewallet: true, atm: true } });
  });
  it("a payout method switched off in Admin disappears from config and refuses orders", async () => {
    await setSetting(state.db!, "payout_methods", { cash: true, bank: true, ewallet: true, atm: false }, "owner");
    try {
      expect((await (await config(req("/api/config"))).json()).payoutMethods.atm).toBe(false);
      const r = await order(req("/api/orders", atm));
      expect(r.status).toBe(409);
      expect((await r.json()).error).toBe("METHOD_UNAVAILABLE");
    } finally {
      await setSetting(state.db!, "payout_methods", { cash: true, bank: true, ewallet: true, atm: true }, "owner");
    }
  });
});
