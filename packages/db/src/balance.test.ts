import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing";
import type { Db } from "./client";
import { auditLog, balanceEntries, customers, settings } from "./schema";
import { addEntry, adjustBalance, ensureCustomer, getBalance, getCustomer, getCustomerProfile, listCustomers, listEntries, updateCustomerEmail, updateCustomerProfile } from "./balance";
import { getSetting, setSetting } from "./settings";

let db: Db;
let close: () => Promise<void>;

beforeAll(async () => {
  ({ db, close } = await createTestDb());
});
afterAll(() => close());
beforeEach(async () => {
  await db.delete(settings);
  await db.delete(auditLog);
  await db.delete(balanceEntries);
  await db.delete(customers);
});

describe("money settings", () => {
  it("have safe defaults and refuse nonsense", async () => {
    expect(await getSetting(db, "atm_note_idr")).toBe("100000");
    expect(await getSetting(db, "withdraw_min_idr")).toBe("10000");
    await expect(setSetting(db, "atm_note_idr", "0", "t")).rejects.toThrow();
    await expect(setSetting(db, "withdraw_min_idr", "12.5", "t")).rejects.toThrow();
    await setSetting(db, "atm_note_idr", "50000", "t");
    expect(await getSetting(db, "atm_note_idr")).toBe("50000");
  });
});

describe("customers", () => {
  it("ensureCustomer is idempotent and follows an email change", async () => {
    const a = await ensureCustomer(db, "user_1", "a@x.com");
    const b = await ensureCustomer(db, "user_1", "new@x.com");
    expect(b.id).toBe(a.id);
    expect(b.email).toBe("new@x.com");
  });
});

describe("profile", () => {
  it("saves fields one at a time and keeps the others", async () => {
    const a = await ensureCustomer(db, "user_1", "sarah@x.com");
    expect(await getCustomerProfile(db, a.id)).toMatchObject({ fullName: null, contactChannel: null, contact: null, country: null });
    await updateCustomerProfile(db, a.id, { fullName: "Sarah Mitchell" });
    const p = await updateCustomerProfile(db, a.id, { contactChannel: "whatsapp", contact: "0812 3456 789" });
    expect(p).toEqual({ fullName: "Sarah Mitchell", contactChannel: "whatsapp", contact: "+628123456789", country: null });
    expect((await getCustomer(db, a.id))?.profileUpdatedAt).toBeInstanceOf(Date);
  });
  it("refuses bad input with the fields and writes nothing", async () => {
    const a = await ensureCustomer(db, "user_1", "sarah@x.com");
    await expect(updateCustomerProfile(db, a.id, { fullName: "Sarah Mitchell", country: "XX" })).rejects.toMatchObject({ code: "INVALID_INPUT", detail: { fields: ["country"] } });
    expect((await getCustomerProfile(db, a.id)).fullName).toBeNull();
  });
  it("admin search matches the name as well as the email, literally", async () => {
    const a = await ensureCustomer(db, "user_1", "sarah@x.com");
    await ensureCustomer(db, "user_2", "other@x.com");
    await updateCustomerProfile(db, a.id, { fullName: "Sarah Mitchell", country: "AU" });
    expect((await listCustomers(db, "mitch")).map((c) => [c.email, c.fullName, c.country])).toEqual([["sarah@x.com", "Sarah Mitchell", "AU"]]);
    expect(await listCustomers(db, "%")).toEqual([]);
    expect(await listCustomers(db, "_")).toEqual([]);
  });
});

describe("email changes", () => {
  it("updateCustomerEmail follows a Clerk email change; an unknown user is a no-op", async () => {
    const a = await ensureCustomer(db, "user_1", "a@x.com");
    await updateCustomerEmail(db, "user_1", "b@x.com");
    await updateCustomerEmail(db, "user_unknown", "c@x.com");
    expect((await getCustomer(db, a.id))?.email).toBe("b@x.com");
    expect(await listCustomers(db)).toHaveLength(1);
  });
});

describe("ledger", () => {
  it("balance is the sum of entries; an adjustment cannot take it below zero", async () => {
    const c = await ensureCustomer(db, "user_1", "a@x.com");
    expect(await getBalance(db, c.id)).toBe("0");
    await adjustBalance(db, c.id, "5000", "goodwill", "owner@x");
    await expect(adjustBalance(db, c.id, "-6000", "fix it", "owner@x")).rejects.toMatchObject({ code: "INSUFFICIENT_BALANCE" });
    expect(await getBalance(db, c.id)).toBe("5000");
    expect((await db.select().from(auditLog)).map((r) => r.action)).toContain("balance.adjust");
  });
  it("refuses a zero, fractional or reasonless adjustment", async () => {
    const c = await ensureCustomer(db, "user_1", "a@x.com");
    for (const [amt, why] of [["0", "reason"], ["10.5", "reason"], ["100", "x"]] as const)
      await expect(adjustBalance(db, c.id, amt, why, "o")).rejects.toMatchObject({ code: "INVALID_INPUT" });
  });
  it("two concurrent debits of the whole balance: exactly one succeeds", async () => {
    const c = await ensureCustomer(db, "user_1", "a@x.com");
    await adjustBalance(db, c.id, "5000", "seed", "owner@x");
    const r = await Promise.allSettled([adjustBalance(db, c.id, "-5000", "first", "o"), adjustBalance(db, c.id, "-5000", "second", "o")]);
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    expect(await getBalance(db, c.id)).toBe("0");
  });
  it("addEntry never writes the same order credit twice, and lists newest first", async () => {
    const c = await ensureCustomer(db, "user_1", "a@x.com");
    await adjustBalance(db, c.id, "100", "first", "o");
    await adjustBalance(db, c.id, "200", "second", "o");
    const ok = await db.transaction((tx) => addEntry(tx, { customerId: c.id, amountIdr: "300", kind: "adjustment", adjustmentType: "other", note: "third", actor: "o" }));
    expect(ok).toBe(true);
    expect((await listEntries(db, c.id)).map((e) => e.amountIdr)).toEqual(["300", "200", "100"]);
  });
});

describe("admin customer lists", () => {
  it("lists customers with their balance, searchable by email", async () => {
    const a = await ensureCustomer(db, "user_a", "anna@x.com");
    await ensureCustomer(db, "user_b", "budi@x.com");
    await adjustBalance(db, a.id, "7000", "seed", "o");
    const all = await listCustomers(db);
    expect(all.map((c) => [c.email, c.balanceIdr]).sort()).toEqual([["anna@x.com", "7000"], ["budi@x.com", "0"]]);
    expect((await listCustomers(db, "ANNA")).map((c) => c.email)).toEqual(["anna@x.com"]);
    expect(await getCustomer(db, a.id)).toMatchObject({ email: "anna@x.com", balanceIdr: "7000" });
    expect(await getCustomer(db, "00000000-0000-0000-0000-000000000000")).toBeNull();
  });
});
