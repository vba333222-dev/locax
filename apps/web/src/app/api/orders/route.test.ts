import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { networks, orders, seed, setSetting, settings, setWatchState, type Db } from "@locax/db";
import { createTestDb } from "@locax/db/testing";

const state: { db: Db | null } = { db: null };
vi.mock("@/lib/server/customer", () => ({ accountsEnabled: () => false, currentCustomer: async () => null }));
vi.mock("@/lib/server/app", async (orig) => ({ ...(await orig<typeof import("@/lib/server/app")>()), getDb: () => state.db }));
const { POST } = await import("./route");
const { GET: health } = await import("../health/route");

const body = { usdt: "1000", networkId: "trc20", customerName: "Jane Visitor", customerContact: "jane@example.com", payoutMethod: "ewallet", payoutDetails: { provider: "GoPay", phoneNumber: "08123456789", accountHolder: "Jane" } };
const post = (over: object, ip: string) => POST(new Request("http://localhost/api/orders", { method: "POST", headers: { origin: "http://localhost", host: "localhost", "content-type": "application/json", "x-forwarded-for": ip }, body: JSON.stringify({ ...body, ...over }) }));
const count = async () => (await state.db!.select({ id: orders.id }).from(orders)).length;

let close: () => Promise<void>;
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
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ status: "ok", rate: "16500", source: "indodax", transport: "ws", basis: "bid", ageMs: 500, staleMs: 30000 })));
});
afterAll(() => {
  vi.useRealTimers();
  return close();
});

describe("order form against bots", () => {
  it("refuses a form whose hidden field was filled, and creates nothing", async () => {
    expect((await post({ website2: "https://spam.example" }, "10.0.0.1")).status).toBe(400);
    expect(await count()).toBe(0);
    expect((await post({ website2: "" }, "10.0.0.1")).status).toBe(201);
  });

  it("refuses a contact's eleventh unpaid order of the day, from any address", async () => {
    for (let i = 0; i < 10; i++) expect((await post({ customerContact: "many@example.com" }, `10.0.1.${i}`)).status).toBe(201);
    const r = await post({ customerContact: "many@example.com" }, "10.0.1.99");
    expect(r.status).toBe(429);
    expect((await r.json()).error).toBe("TOO_MANY_ORDERS");
  });

  it("refuses more than 20 tries an hour from one address, even when spread out", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const t0 = Date.now();
    const codes: number[] = [];
    for (let i = 0; i < 21; i++) {
      vi.setSystemTime(t0 + i * 61_000);
      codes.push((await post({ usdt: "bad" }, "10.0.2.1")).status);
    }
    expect(codes.slice(0, 20).every((c) => c === 400)).toBe(true);
    expect(codes[20]).toBe(429);
    vi.setSystemTime(t0 + 3_601_000);
    expect((await post({ usdt: "bad" }, "10.0.2.1")).status).toBe(400);
    vi.useRealTimers();
  });
});

describe("health for the uptime monitor", () => {
  it("says which background job is late, without turning the site itself unhealthy", async () => {
    const r = await health(new Request("http://localhost/api/health"));
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true, db: true, rate: "ok", jobs: { maintenance: "late", deposits: "late" } });
  });

  it("?all answers 503 until every part works, so a plain status check is enough", async () => {
    const all = async () => (await health(new Request("http://localhost/api/health?all"))).status;
    expect(await all()).toBe(503);
    await state.db!.insert(settings).values({ key: "maintenance_last_run", value: true });
    expect(await all()).toBe(503); // the deposit watch is still late
    await setWatchState(state.db!, "trc20", "TXyzExampleAddressForTestsOnly000000000", { state: "watching", lastOkAt: new Date() });
    expect(await all()).toBe(200);
    vi.stubGlobal("fetch", async () => new Response("", { status: 503 }));
    expect(await all()).toBe(503); // no market rate
    expect((await health(new Request("http://localhost/api/health"))).status).toBe(200);
  });
});
