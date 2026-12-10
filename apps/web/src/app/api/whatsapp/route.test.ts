import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { setSetting, type Db } from "@locax/db";
import { createTestDb } from "@locax/db/testing";

const state: { db: Db | null } = { db: null };
vi.mock("@/lib/server/app", async (orig) => ({ ...(await orig<typeof import("@/lib/server/app")>()), getDb: () => state.db }));
const { GET } = await import("./route");
const { GET: config } = await import("../config/route");

let close: () => Promise<void>;
const get = () => GET(new Request("http://localhost/api/whatsapp"));
const publicConfig = async () => (await config(new Request("http://localhost/api/config"))).text();

beforeAll(async () => {
  ({ db: state.db, close } = await createTestDb());
  vi.stubEnv("RATE_MODE", "live");
});
afterAll(() => close());

it("redirects to the number set in Admin, which the public config never carries; removed = 404", async () => {
  await setSetting(state.db!, "support_whatsapp", "+6281234567890", "o");
  const r = await get();
  expect(r.status).toBe(302);
  expect(r.headers.get("location")).toBe("https://wa.me/6281234567890");
  expect(r.headers.get("cache-control")).toBe("no-store");
  expect(await publicConfig()).not.toContain("6281234567890");
  expect(JSON.parse(await publicConfig()).support.whatsapp).toBe(true);

  await setSetting(state.db!, "support_whatsapp", "", "o");
  expect((await get()).status).toBe(404);
  expect(JSON.parse(await publicConfig()).support.whatsapp).toBe(false);
});
