import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "./client";
import { setWatchState } from "./deposits";
import { jobHealth, markMaintenanceRun } from "./health";
import { depositWatchState, networks, settings } from "./schema";
import { seed } from "./seed";
import { createTestDb } from "./testing";

const t0 = new Date("2026-12-01T10:00:00Z");
const min = (n: number) => new Date(t0.getTime() + n * 60_000);
let db: Db;
let close: () => Promise<void>;
beforeAll(async () => {
  ({ db, close } = await createTestDb());
});
afterAll(() => close());
beforeEach(async () => {
  await db.delete(depositWatchState);
  await db.delete(settings);
  await db.delete(networks);
  await seed(db);
});

describe("job health", () => {
  it("maintenance is late until it has run, and again 10 minutes after its last full run", async () => {
    expect((await jobHealth(db, t0)).maintenance).toBe("late");
    await markMaintenanceRun(db, t0);
    expect((await jobHealth(db, min(9))).maintenance).toBe("ok");
    expect((await jobHealth(db, min(11))).maintenance).toBe("late");
    await markMaintenanceRun(db, min(11));
    expect((await jobHealth(db, min(12))).maintenance).toBe("ok");
  });

  it("the deposit watch is late when any address customers pay to was not read for 10 minutes", async () => {
    expect((await jobHealth(db, t0)).deposits).toBe("ok"); // nothing to watch
    await db.update(networks).set({ enabled: true, depositAddress: "TNow" }).where(eq(networks.id, "trc20"));
    expect((await jobHealth(db, t0)).deposits).toBe("late"); // never read
    await setWatchState(db, "trc20", "TNow", { state: "watching", lastOkAt: t0 });
    await setWatchState(db, "trc20", "TOld", { state: "error", lastError: "gone" }); // no longer used
    expect((await jobHealth(db, min(9))).deposits).toBe("ok");
    expect((await jobHealth(db, min(11))).deposits).toBe("late");
  });
});
