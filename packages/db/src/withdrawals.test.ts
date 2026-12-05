import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing";
import type { Db } from "./client";
import { adjustBalance, ensureCustomer, getBalance } from "./balance";
import { listWithdrawals, markWithdrawalPaid, readWithdrawalDetails, rejectWithdrawal, requestWithdrawal } from "./withdrawals";
import { auditLog, balanceEntries, customers, settings, withdrawals } from "./schema";

let db: Db;
let close: () => Promise<void>;
const key = randomBytes(32);
const gopay = { method: "ewallet" as const, details: { provider: "GoPay", phoneNumber: "08123456789", accountHolder: "Jane" } };
const err = (p: Promise<unknown>) => p.then(() => "ok", (e) => (e as { code?: string }).code ?? (e as Error).message);
let c: { id: string };

beforeAll(async () => {
  ({ db, close } = await createTestDb());
});
afterAll(() => close());
beforeEach(async () => {
  await db.delete(auditLog);
  await db.delete(balanceEntries);
  await db.delete(withdrawals);
  await db.delete(customers);
  await db.delete(settings);
  c = await ensureCustomer(db, "user_1", "jane@example.com");
  await adjustBalance(db, c.id, "50000", "seed", "o");
});

describe("withdrawals", () => {
  it("hold the money on request and allow one open request", async () => {
    const w = await requestWithdrawal(db, c.id, { amountIdr: "20000", ...gopay }, key);
    expect(await getBalance(db, c.id)).toBe("30000");
    expect(await err(requestWithdrawal(db, c.id, { amountIdr: "10000", ...gopay }, key))).toBe("OPEN_WITHDRAWAL");
    expect(await readWithdrawalDetails(db, w.id, key)).toEqual(gopay.details);
    expect((await listWithdrawals(db, { status: "REQUESTED" }))[0]).toMatchObject({ id: w.id, email: "jane@example.com", amountIdr: "20000" });
  });
  it("refuse amounts below the minimum or above the balance", async () => {
    expect(await err(requestWithdrawal(db, c.id, { amountIdr: "9999", ...gopay }, key))).toBe("BELOW_MINIMUM");
    expect(await err(requestWithdrawal(db, c.id, { amountIdr: "50001", ...gopay }, key))).toBe("INSUFFICIENT_BALANCE");
    expect(await err(requestWithdrawal(db, c.id, { amountIdr: "12.5", ...gopay }, key))).toBe("INVALID_INPUT");
  });
  it("two requests at once take the money once", async () => {
    const r = await Promise.allSettled([requestWithdrawal(db, c.id, { amountIdr: "50000", ...gopay }, key), requestWithdrawal(db, c.id, { amountIdr: "50000", ...gopay }, key)]);
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    expect(await getBalance(db, c.id)).toBe("0");
  });
  it("a rejection gives the money back once; paid keeps it out; both are audited", async () => {
    const w = await requestWithdrawal(db, c.id, { amountIdr: "20000", ...gopay }, key);
    await rejectWithdrawal(db, w.id, { reason: "wrong number" }, "op@x");
    expect(await getBalance(db, c.id)).toBe("50000");
    expect(await err(rejectWithdrawal(db, w.id, { reason: "again" }, "op@x"))).toBe("INVALID_INPUT");
    const w2 = await requestWithdrawal(db, c.id, { amountIdr: "50000", ...gopay }, key);
    await markWithdrawalPaid(db, w2.id, { paidRef: "GOPAY-123" }, "op@x");
    expect(await getBalance(db, c.id)).toBe("0");
    expect((await listWithdrawals(db, { customerId: c.id })).map((x) => x.status).sort()).toEqual(["PAID", "REJECTED"]);
    expect((await db.select().from(auditLog)).map((a) => a.action)).toEqual(expect.arrayContaining(["withdrawal.paid", "withdrawal.rejected"]));
  });
});
