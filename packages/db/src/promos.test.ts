import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing";
import type { Db } from "./client";
import { createOrder, OrderError, transitionOrder, type OrderDeps, type RateInput } from "./orders";
import { addPromoCodes, checkPromo, createPromo, getPromo, listPromos, normalizeContact, setPromoActive } from "./promos";
import { auditLog, networks, orderEvents, orders, promoCodes, promos, settings } from "./schema";
import { seed } from "./seed";
import { setSetting } from "./settings";

let db: Db;
let close: () => Promise<void>;
const key = randomBytes(32);
const rate: RateInput = { status: "ok", rate: "16500", source: "indodax", transport: "ws", basis: "bid", ageMs: 800, staleMs: 30_000 };
const deps = (): OrderDeps => ({ getRate: async () => rate, ordersHardEnabled: true, encryptionKey: key, now: () => new Date("2026-12-05T10:00:00Z") });
const input = { usdt: "1000", networkId: "trc20", payoutMethod: "bank" as const, customerName: "Jane Visitor", customerContact: "jane@example.com", payoutDetails: { bankName: "BCA" } };
const code = async (p: Promise<unknown>) => p.then(() => "ok", (e) => (e instanceof OrderError ? `${e.code}:${String(e.detail?.reason ?? "")}` : `other:${(e as Error).message}`));
const base = { title: "Welcome Bali", kind: "percent" as const, value: "100", minUsdt: "50", expiresAt: null, maxUses: null, perContactOnce: true };

beforeAll(async () => {
  ({ db, close } = await createTestDb());
});
afterAll(() => close());
beforeEach(async () => {
  await db.delete(auditLog);
  await db.delete(orderEvents);
  await db.delete(orders);
  await db.delete(promoCodes);
  await db.delete(promos);
  await db.delete(settings);
  await seed(db);
  await db.update(networks).set({ enabled: true, depositAddress: "TXyzExampleAddressForTestsOnly000000000" }).where(eq(networks.id, "trc20"));
  await setSetting(db, "orders_enabled", true, "test");
});

describe("contacts", () => {
  it("normalises the ways one person writes the same contact", () => {
    expect(normalizeContact(" Jane@Example.com ")).toBe("jane@example.com");
    expect(normalizeContact("+62 812-3456-789")).toBe(normalizeContact("0812 3456 789"));
    expect(normalizeContact("62812.3456.789")).toBe("08123456789");
  });
});

describe("creating promos and codes", () => {
  it("a shared code is stored uppercase; a typed code that exists is refused", async () => {
    const p = await createPromo(db, { ...base, codes: { shared: "welcome" } }, "owner");
    expect((await getPromo(db, p.id))!.codes.map((c) => c.code)).toEqual(["WELCOME"]);
    await expect(createPromo(db, { ...base, codes: { shared: "WELCOME" } }, "owner")).rejects.toThrow(/already exists/);
  });
  it("a batch makes unique single-use random codes in the XXXX-XXXX format, and more can be added", async () => {
    const p = await createPromo(db, { ...base, codes: { batch: 25 } }, "owner");
    await addPromoCodes(db, p.id, 5, "owner");
    const codes = (await getPromo(db, p.id))!.codes;
    expect(codes).toHaveLength(30);
    expect(new Set(codes.map((c) => c.code)).size).toBe(30);
    for (const c of codes) {
      expect(c.code).toMatch(/^[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/);
      expect(c.singleUse).toBe(true);
    }
  });
  it("rejects nonsense rules and logs every change", async () => {
    await expect(createPromo(db, { ...base, value: "0", codes: { batch: 1 } }, "owner")).rejects.toThrow();
    await expect(createPromo(db, { ...base, value: "150", codes: { batch: 1 } }, "owner")).rejects.toThrow();
    await expect(createPromo(db, { ...base, title: "x", codes: { batch: 1 } }, "owner")).rejects.toThrow();
    await expect(createPromo(db, { ...base, codes: { batch: 501 } }, "owner")).rejects.toThrow();
    const p = await createPromo(db, { ...base, codes: { batch: 1 } }, "owner");
    await setPromoActive(db, p.id, false, "owner");
    const actions = (await db.select().from(auditLog)).map((a) => a.action);
    expect(actions).toEqual(expect.arrayContaining(["promo.create", "promo.update"]));
  });
});

describe("checking a code", () => {
  it("returns the promo for a valid code, case-insensitively", async () => {
    await createPromo(db, { ...base, codes: { shared: "WELCOME" } }, "owner");
    const r = await checkPromo(db, " welcome ", "100");
    expect(r).toMatchObject({ ok: true, promo: { title: "Welcome Bali", kind: "percent", value: "100" } });
  });
  it("says why a code does not apply", async () => {
    const p = await createPromo(db, { ...base, expiresAt: new Date("2026-12-01T00:00:00Z"), codes: { shared: "OLD1" } }, "owner");
    expect(await checkPromo(db, "NOPE", "100")).toMatchObject({ ok: false, reason: "UNKNOWN" });
    expect(await checkPromo(db, "OLD1", "100", undefined, new Date("2026-12-05T00:00:00Z"))).toMatchObject({ ok: false, reason: "EXPIRED" });
    await createPromo(db, { ...base, codes: { shared: "BIG1" } }, "owner");
    expect(await checkPromo(db, "BIG1", "10")).toMatchObject({ ok: false, reason: "MIN_AMOUNT", minUsdt: "50" });
    // a switched-off promo reads as unknown, so codes cannot be probed for being real
    await setPromoActive(db, p.id, false, "owner");
    expect(await checkPromo(db, "OLD1", "100")).toMatchObject({ ok: false, reason: "UNKNOWN" });
  });
});

describe("orders with a promo", () => {
  it("locks the promo into the order and pays it out", async () => {
    await createPromo(db, { ...base, codes: { shared: "WELCOME" } }, "owner");
    const o = await createOrder(db, deps(), { ...input, promoCode: "welcome" });
    expect(o.quote.promoIdr).toBe("330000");
    expect(o.promo).toEqual({ title: "Welcome Bali", code: "WELCOME" });
    const [row] = await db.select().from(orders).where(eq(orders.reference, o.reference));
    expect(row).toMatchObject({ promoCode: "WELCOME", promoTitle: "Welcome Bali", promoIdr: "330000", promoKind: "percent" });
  });
  it("an unknown code refuses the order with the reason, never silently drops it", async () => {
    expect(await code(createOrder(db, deps(), { ...input, promoCode: "NOPE" }))).toBe("PROMO_INVALID:UNKNOWN");
  });
  it("once per contact: the same person cannot use a new-customer promo twice", async () => {
    await createPromo(db, { ...base, codes: { shared: "WELCOME" } }, "owner");
    await createOrder(db, deps(), { ...input, promoCode: "WELCOME" });
    expect(await code(createOrder(db, deps(), { ...input, customerContact: " JANE@example.com", promoCode: "WELCOME" }))).toBe("PROMO_INVALID:ALREADY_USED");
    expect(await code(createOrder(db, deps(), { ...input, customerContact: "sam@example.com", promoCode: "WELCOME" }))).toBe("ok");
  });
  it("a single-use code and the quota are used up, and come back when the order does not go ahead", async () => {
    const p = await createPromo(db, { ...base, maxUses: 1, perContactOnce: false, codes: { batch: 2 } }, "owner");
    const [c1, c2] = (await getPromo(db, p.id))!.codes.map((c) => c.code);
    const o = await createOrder(db, deps(), { ...input, promoCode: c1 });
    expect(await code(createOrder(db, deps(), { ...input, promoCode: c1 }))).toBe("PROMO_INVALID:USED_UP");
    expect(await code(createOrder(db, deps(), { ...input, promoCode: c2 }))).toBe("PROMO_INVALID:USED_UP");
    await transitionOrder(db, o.reference, "CANCELLED", "customer");
    expect(await code(createOrder(db, deps(), { ...input, promoCode: c1 }))).toBe("ok");
    const listed = (await listPromos(db)).find((x) => x.id === p.id)!;
    expect(listed.uses).toBe(1);
  });
});
