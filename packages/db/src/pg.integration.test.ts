import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { createDb } from "./client";
import { createOrder, orderHistory, OrderError, recordDeposit, transitionOrder } from "./orders";
import { networks } from "./schema";
import { setSetting } from "./settings";
import { adjustBalance, ensureCustomer, getBalance } from "./balance";
import { requestWithdrawal } from "./withdrawals";

const url = process.env.TEST_DATABASE_URL;

/** Needs a real, migrated and seeded Postgres: TEST_DATABASE_URL=postgres://... npm run test -w packages/db */
describe.skipIf(!url)("real Postgres: true concurrency", () => {
  it("parallel transitions on separate connections: exactly one wins; deposits with the same hash: exactly one wins", async () => {
    const { db, close } = createDb(url!);
    try {
      await db.update(networks).set({ enabled: true, depositAddress: "TIntegrationTestAddress0000000000000" }).where(eq(networks.id, "trc20"));
      await setSetting(db, "orders_enabled", true, "it");
      const deps = { getRate: async () => ({ status: "ok" as const, rate: "16500", source: "indodax", transport: "ws", basis: "bid", ageMs: 10, staleMs: 30000 }), ordersHardEnabled: true, encryptionKey: randomBytes(32) };
      const input = { usdt: "100", networkId: "trc20", payoutMethod: "bank" as const, customerName: "Int Test", customerContact: "it@example.com" };

      const o = await createOrder(db, deps, input);
      await recordDeposit(db, o.reference, { txHash: randomBytes(32).toString("hex"), amountUsdt: "100", actor: "it" });
      await transitionOrder(db, o.reference, "UNDER_REVIEW", "it");
      const r = await Promise.allSettled(Array.from({ length: 8 }, (_, i) => transitionOrder(db, o.reference, i % 2 ? "APPROVED" : "REQUOTE_REQUIRED", `op${i}`)));
      expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
      expect(r.filter((x) => x.status === "rejected" && (x.reason as OrderError).code === "INVALID_TRANSITION")).toHaveLength(7);
      expect((await orderHistory(db, o.reference)).filter((e) => e.fromStatus === "UNDER_REVIEW")).toHaveLength(1);

      const hash = randomBytes(32).toString("hex");
      const [a, b] = [await createOrder(db, deps, input), await createOrder(db, deps, input)];
      const dep = await Promise.allSettled([recordDeposit(db, a.reference, { txHash: hash, amountUsdt: "100", actor: "x" }), recordDeposit(db, b.reference, { txHash: hash, amountUsdt: "100", actor: "y" })]);
      // Without a unique index this would be a race; the check-then-write must be serialized or constrained.
      expect(dep.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    } finally {
      await close();
    }
  });

  it("parallel debits of the whole balance on separate connections: exactly one wins", async () => {
    const { db, close } = createDb(url!);
    try {
      const c = await ensureCustomer(db, `it_${randomBytes(6).toString("hex")}`, "it@example.com");
      await adjustBalance(db, c.id, "5000", "seed", "it");
      const r = await Promise.allSettled(Array.from({ length: 6 }, (_, i) => adjustBalance(db, c.id, "-5000", `take ${i}`, "it")));
      expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
      expect(await getBalance(db, c.id)).toBe("0");
    } finally {
      await close();
    }
  });

  it("parallel orders using the balance and parallel withdrawals on separate connections: the balance is spent once", async () => {
    const { db, close } = createDb(url!);
    try {
      await db.update(networks).set({ enabled: true, depositAddress: "TIntegrationTestAddress0000000000000" }).where(eq(networks.id, "trc20"));
      await setSetting(db, "orders_enabled", true, "it");
      const key = randomBytes(32);
      const deps = { getRate: async () => ({ status: "ok" as const, rate: "16500", source: "indodax", transport: "ws", basis: "bid", ageMs: 10, staleMs: 30000 }), ordersHardEnabled: true, accountsEnabled: true, encryptionKey: key };
      const c = await ensureCustomer(db, `it_${randomBytes(6).toString("hex")}`, "it@example.com");
      await adjustBalance(db, c.id, "12050", "seed", "it");
      const input = { usdt: "100", networkId: "trc20", payoutMethod: "bank" as const, customerName: "Int Test", customerContact: "it@example.com", customerId: c.id, useBalance: true };
      const os = await Promise.all(Array.from({ length: 20 }, () => createOrder(db, deps, input)));
      expect(os.reduce((n, o) => n + Number(o.balanceUsedIdr), 0)).toBe(12050);
      expect(await getBalance(db, c.id)).toBe("0");

      const d = await ensureCustomer(db, `it_${randomBytes(6).toString("hex")}`, "it2@example.com");
      await adjustBalance(db, d.id, "50000", "seed", "it");
      const ws = await Promise.allSettled(Array.from({ length: 6 }, () => requestWithdrawal(db, d.id, { amountIdr: "50000", method: "ewallet", details: { provider: "GoPay", phoneNumber: "08123456789", accountHolder: "It" } }, key)));
      expect(ws.filter((x) => x.status === "fulfilled")).toHaveLength(1);
      expect(await getBalance(db, d.id)).toBe("0");
    } finally {
      await close();
    }
  });
});
