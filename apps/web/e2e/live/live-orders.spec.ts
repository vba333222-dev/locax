import { expect, test } from "@playwright/test";

const CONTROL = "http://127.0.0.1:4300";
const post = (path: string, body: unknown) => fetch(`${CONTROL}${path}`, { method: "POST", body: JSON.stringify(body) });
const setSource = (which: "indodax" | "tokocrypto", patch: Record<string, unknown>) => post("/set", { which, patch });
const healthy = async () => {
  for (const w of ["indodax", "tokocrypto"] as const) await setSource(w, { publish: true, restUp: true });
  await post("/orders-enabled", { enabled: true });
};
test.beforeEach(healthy);
test.afterAll(healthy);

const fillBank = async (page: import("@playwright/test").Page, over: Record<string, string> = {}) => {
  const v = { name: "Jane Visitor", contact: "jane@example.com", bank: "BCA", account: "1234567890", holder: "Jane Visitor", ...over };
  await page.getByLabel("Full name").fill(v.name);
  await page.getByLabel("Email or WhatsApp").fill(v.contact);
  await page.getByRole("radiogroup", { name: "Bank" }).getByRole("radio", { name: v.bank }).check();
  await page.getByLabel("Account number").fill(v.account);
  await page.getByLabel("Account holder name").fill(v.holder);
  await page.getByRole("checkbox").nth(0).check();
  await page.getByRole("checkbox").nth(1).check();
};
const ORDER_URL = "/en/exchange/order?usdt=1000&network=trc20&method=bank";

test("calculator sends the visitor to the order form with their selection when ordering is open", async ({ page }) => {
  await page.goto("/en/exchange");
  const cta = page.getByRole("link", { name: "Continue Exchange" });
  await expect(cta).toBeVisible({ timeout: 20_000 });
  await expect(cta).toHaveAttribute("href", /\/en\/exchange\/order\?usdt=1000&network=trc20&method=cash&area=kuta/);
});

test("full flow: create order, see locked quote, deposit instructions, countdown; cancel hides the address", async ({ page }) => {
  await page.goto(ORDER_URL);
  // the submit stays enabled (validation runs on submit); an empty submit names what is missing and stays on the form
  await page.getByRole("button", { name: "Create order and lock quote" }).click();
  await expect(page).toHaveURL(/exchange\/order/);
  await fillBank(page);
  await page.getByRole("button", { name: "Create order and lock quote" }).click();
  await page.waitForURL(/\/en\/order\/LX-/);
  const ref = (await page.getByTestId("order-reference").textContent())!;
  expect(ref).toMatch(/^LX-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/);
  await expect(page.getByTestId("order-status")).toHaveAttribute("data-status", "PENDING_DEPOSIT");
  await expect(page.getByTestId("deposit-address")).toHaveText(/^T\w{33,36}$/);
  await expect(page.getByTestId("order-countdown")).toContainText(/Quote valid for [0-4]:\d\d/);
  await expect(page.getByText("Rp16,021,500").first()).toBeVisible();
  await expect(page.getByText("Send exactly")).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("order-reference")).toHaveText(ref);
  await page.getByRole("button", { name: "Cancel this order" }).click();
  await page.getByRole("button", { name: "Yes, cancel order" }).click();
  await expect(page.getByTestId("order-status")).toHaveAttribute("data-status", "CANCELLED");
  await expect(page.getByTestId("deposit-address")).toHaveCount(0);
});

test("public order API never returns personal data", async ({ page, request }) => {
  await page.goto(ORDER_URL);
  await fillBank(page, { contact: "private-person@example.com", account: "9988776655" });
  await page.getByRole("button", { name: "Create order and lock quote" }).click();
  await page.waitForURL(/\/en\/order\/LX-/);
  const ref = (await page.getByTestId("order-reference").textContent())!;
  const body = JSON.stringify(await (await request.get(`/api/orders/${ref}`)).json());
  expect(body).not.toMatch(/private-person|9988776655|Jane|BCA/);
});

test("bad bank details are rejected with a visible error and no order is created", async ({ page }) => {
  await page.goto(ORDER_URL);
  await fillBank(page, { account: "12ab" });
  await page.getByRole("button", { name: "Create order and lock quote" }).click();
  await expect(page.getByText("Please check the highlighted details").first()).toBeVisible();
  await expect(page).toHaveURL(/exchange\/order/);
});

test("no fresh rate: the order is refused with a clear message, never priced from old data", async ({ page }) => {
  await page.goto(ORDER_URL);
  await fillBank(page);
  for (const w of ["indodax", "tokocrypto"] as const) await setSource(w, { publish: false, restUp: false });
  await expect.poll(async () => (await (await page.request.get("/api/rate")).json()).status, { timeout: 25_000 }).toBe("unavailable");
  await page.getByRole("button", { name: "Create order and lock quote" }).click();
  await expect(page.getByText("We cannot lock a fresh market rate right now")).toBeVisible();
  await expect(page).toHaveURL(/exchange\/order/);
});

test("when ordering is closed the API refuses and the calculator does not link to the form", async ({ page, request }) => {
  await post("/orders-enabled", { enabled: false });
  const r = await request.post("/api/orders", { headers: { origin: "http://localhost:3101" }, data: { usdt: "100", networkId: "trc20", payoutMethod: "bank", customerName: "Jane Visitor", customerContact: "jane@example.com", payoutDetails: { bankName: "BCA", accountNumber: "1234567890", accountHolder: "Jane" } } });
  expect(r.status()).toBe(403);
  expect((await r.json()).error).toBe("ORDERS_CLOSED");
  await page.goto("/en");
  // closed: Continue becomes a preview of the steps on the same page, never a link to the form
  await expect(page.getByRole("link", { name: "See What Happens Next" })).toHaveAttribute("href", "#route", { timeout: 20_000 });
  await expect(page.locator('a[href*="/exchange/order"]')).toHaveCount(0);
});

test("cross-site POSTs and malformed bodies are refused", async ({ request }) => {
  const body = { usdt: "100", networkId: "trc20", payoutMethod: "bank" };
  expect((await request.post("/api/orders", { data: body })).status()).toBe(403); // no Origin
  expect((await request.post("/api/orders", { headers: { origin: "https://evil.example" }, data: body })).status()).toBe(403);
  const bad = await request.post("/api/orders", { headers: { origin: "http://localhost:3101", "content-type": "application/json" }, data: "{not json" });
  expect(bad.status()).toBe(400);
  const order = { usdt: "100", networkId: "trc20", customerName: "Jane Visitor", customerContact: "jane@example.com" };
  const post = (data: object) => request.post("/api/orders", { headers: { origin: "http://localhost:3101" }, data: { ...order, ...data } });
  // only the listed banks and e-wallets, and ATM only with its conditions accepted
  expect((await post({ payoutMethod: "bank", payoutDetails: { bankName: "Bank Jago", accountNumber: "1234567890", accountHolder: "Jane" } })).status()).toBe(400);
  expect((await post({ payoutMethod: "ewallet", payoutDetails: { provider: "ShopeePay", phoneNumber: "081234567890", accountHolder: "Jane" } })).status()).toBe(400);
  expect((await post({ payoutMethod: "atm", payoutDetails: { bank: "BCA", phoneNumber: "081234567890", acceptsTerms: false } })).status()).toBe(400);
  expect((await post({ payoutMethod: "atm", payoutDetails: { bank: "BRI", phoneNumber: "081234567890", acceptsTerms: true } })).status()).toBe(400);
  const big = await request.post("/api/orders", { headers: { origin: "http://localhost:3101", "content-type": "application/json" }, data: JSON.stringify({ x: "a".repeat(20_000) }) });
  expect(big.status()).toBe(413);
});

test("invalid or unknown references 404 without leaking details", async ({ page, request }) => {
  expect((await request.get("/api/orders/not-a-reference")).status()).toBe(404);
  const r = await request.get("/api/orders/LX-AAAAA-AAAAA");
  expect(r.status()).toBe(404);
  expect(JSON.stringify(await r.json())).not.toMatch(/select|postgres|stack/i);
  expect((await page.goto("/en/order/bad-ref"))!.status()).toBe(404);
});

test("config endpoint exposes no deposit addresses", async ({ request }) => {
  const r = await request.get("/api/config");
  expect(r.status()).toBe(200);
  const text = JSON.stringify(await r.json());
  expect(text).not.toMatch(/TBXSw8fM4jpQkGc6zZjsVABFpVN7UvXPdV|depositAddress|deposit_address/);
  expect(JSON.parse(text)).toMatchObject({ ordersOpen: true });
});

test("cardless ATM: pick the bank's ATM, give a phone for the code, accept the 1 km / 30 minute conditions", async ({ page }) => {
  await page.goto("/en/exchange/order?usdt=1000&network=trc20&method=atm");
  await page.getByLabel("Full name").fill("Jane Visitor");
  await page.getByLabel("Email or WhatsApp").fill("jane@example.com");
  // the conditions are stated before the order and accepted in the confirm step
  await expect(page.getByText("Order only when you are within 1 km of that bank's ATM.")).toBeVisible();
  await expect(page.getByText(/within 30 minutes\. After that the code expires/)).toBeVisible();
  await page.getByRole("radiogroup", { name: "ATM bank" }).getByRole("radio", { name: "Mandiri" }).check();
  await page.getByLabel("Phone number for the code").fill("081234567890");
  for (const box of await page.getByRole("checkbox").all()) await box.check();
  await page.getByRole("button", { name: "Create order and lock quote" }).click();
  await page.waitForURL(/\/en\/order\/LX-/);
  await expect(page.getByTestId("order-status")).toHaveAttribute("data-status", "PENDING_DEPOSIT");
});
