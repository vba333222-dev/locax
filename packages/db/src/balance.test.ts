import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing";
import type { Db } from "./client";
import { settings } from "./schema";
import { getSetting, setSetting } from "./settings";

let db: Db;
let close: () => Promise<void>;

beforeAll(async () => {
  ({ db, close } = await createTestDb());
});
afterAll(() => close());
beforeEach(async () => {
  await db.delete(settings);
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
