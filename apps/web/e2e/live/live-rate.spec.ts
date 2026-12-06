import { expect, test, type Page } from "@playwright/test";

const CONTROL = "http://127.0.0.1:4300";
const set = (which: "indodax" | "tokocrypto", patch: Record<string, unknown>) =>
  fetch(`${CONTROL}/set`, { method: "POST", body: JSON.stringify({ which, patch }) });

const healthy = async () => {
  for (const w of ["indodax", "tokocrypto"] as const) await set(w, { publish: true, restUp: true, restForceStatus: null });
  await set("indodax", { bid: 16500 });
  await set("tokocrypto", { bid: 16498 });
};
test.beforeEach(healthy);
test.afterAll(healthy);

const badge = (page: Page) => page.getByTestId("rate-badge").first();

test("shows the live primary-source rate with source and age", async ({ page }) => {
  await page.goto("/en");
  await expect(badge(page)).toHaveAttribute("data-rate-state", "live", { timeout: 15_000 });
  await expect(badge(page)).toHaveText("Live rate");
  await expect(page.getByText("Demo rate, not live")).toHaveCount(0);
  await expect(page.getByTestId("rate-meta")).toContainText("Source: Indodax");
  await expect(page.getByTestId("rate-meta")).toContainText(/Updated \d+s ago/);
  // 1000 USDT at 16,500 with the demo pricing config (see packages/pricing spec example)
  await expect(page.getByText("Rp16,021,500").first()).toBeVisible();
});

test("a price move reaches the page without reloading", async ({ page }) => {
  await page.goto("/en");
  await expect(badge(page)).toHaveAttribute("data-rate-state", "live", { timeout: 15_000 });
  await set("indodax", { bid: 16600 });
  await expect(page.getByRole("definition").filter({ hasText: "Rp16,600" }).first()).toBeVisible({ timeout: 10_000 });
});

test("falls back to the backup source and says the rate is delayed", async ({ page }) => {
  await set("indodax", { publish: false, restUp: false });
  await page.goto("/en");
  await expect(badge(page)).toHaveAttribute("data-rate-state", "delayed", { timeout: 20_000 });
  await expect(badge(page)).toHaveText("Delayed rate");
  await expect(page.getByTestId("rate-meta")).toContainText("Source: Tokocrypto");
});

test("pauses quotes and disables Continue when every source goes quiet, then recovers", async ({ page }) => {
  await page.goto("/en");
  await expect(badge(page)).toHaveAttribute("data-rate-state", "live", { timeout: 15_000 });
  for (const w of ["indodax", "tokocrypto"] as const) await set(w, { publish: false, restUp: false });
  await expect(badge(page)).toHaveAttribute("data-rate-state", "unavailable", { timeout: 25_000 });
  await expect(page.getByTestId("rate-paused")).toContainText("Quotes are paused");
  await expect(page.getByText("Rp —").first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Continue Exchange|See What Happens Next|See Full Breakdown/ })).toBeDisabled();
  await expect(page.getByRole("link", { name: /Continue Exchange|See What Happens Next|See Full Breakdown/ })).toHaveCount(0);
  // Never falls back to the demo rate
  await expect(page.getByText(/16,500/)).toHaveCount(0);
  await healthy();
  await expect(badge(page)).toHaveAttribute("data-rate-state", /live|delayed/, { timeout: 25_000 });
  await expect(page.getByRole("link", { name: /Continue Exchange|See What Happens Next|See Full Breakdown/ })).toBeVisible();
});

test("Russian page uses localized live labels", async ({ page }) => {
  await page.goto("/ru");
  await expect(badge(page)).toHaveText("Курс в реальном времени", { timeout: 15_000 });
});

test("public API exposes the rate but not internals, and status is not exposed by the web app", async ({ request }) => {
  const r = await request.get("/api/rate");
  expect(r.status()).toBe(200);
  const body = await r.json();
  expect(body).toMatchObject({ status: expect.stringMatching(/ok|degraded/), pair: "USDT/IDR" });
  expect(JSON.stringify(body)).not.toMatch(/token|sources|error/i);
  expect((await request.get("/api/status")).status()).toBe(404);
});

test("the rate page server-renders today's rate and the payout table for crawlers", async ({ request }) => {
  test.setTimeout(150_000);
  // ISR: the build ran without a market feed, so poll until the page has regenerated with a live number.
  await expect
    .poll(async () => (await (await request.get("/en/rate")).text()).includes("Rp16,500"), { timeout: 120_000, intervals: [5_000] })
    .toBe(true);
  const html = await (await request.get("/en/rate")).text();
  expect(html).toContain("What you receive");
  expect(html).toContain("1000 USDT");
  expect(html).toContain('"@type":"ExchangeRateSpecification"');
});
