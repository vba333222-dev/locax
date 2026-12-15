import { expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { hotp, totpStep } from "@locax/db";
import ExcelJS from "exceljs";

const CONTROL = "http://127.0.0.1:4300";
const BASE = "http://localhost:3101";
const secrets = async () => (await (await fetch(`${CONTROL}/admin-secrets`)).json()) as { password: string; totp: { owner: string; ops: string; finance: string } };
const post = (path: string, body: unknown) => fetch(`${CONTROL}${path}`, { method: "POST", body: JSON.stringify(body) });

async function signIn(browser: Browser, email: string, totpSecret?: string): Promise<BrowserContext> {
  const s = await secrets();
  const ctx = await browser.newContext({ baseURL: BASE });
  const page = await ctx.newPage();
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(s.password);
  // TOTP codes are single-use per 30 s step: use the current one (each role logs in once per run).
  if (totpSecret) await page.getByLabel("Authenticator code").fill(hotp(totpSecret, totpStep(Date.now())));
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/admin$/);
  await page.close();
  return ctx;
}

let owner: BrowserContext;
let ops: BrowserContext;
let viewer: BrowserContext;

test.beforeAll(async ({ browser }) => {
  const s = await secrets();
  owner = await signIn(browser, "owner@locax.test", s.totp.owner);
  ops = await signIn(browser, "ops@locax.test", s.totp.ops);
  viewer = await signIn(browser, "viewer@locax.test");
});
test.afterAll(async () => {
  await owner?.close();
  await ops?.close();
  await viewer?.close();
  for (const w of ["indodax", "tokocrypto"] as const) await post("/set", { which: w, patch: { publish: true, restUp: true } });
  await post("/orders-enabled", { enabled: true });
});

/** A USDT transfer lands on the order's deposit address (what the worker would store), then the operator confirms it with one click. */
async function recordFromChain(page: Page, reference: string) {
  await page.goto(`/admin/orders/${reference}`);
  const send = (await page.locator('dt:text-is("USDT to send") + dd').innerText()).trim();
  const toAddress = (await page.locator('dt:has-text("Deposit address") + dd').innerText()).trim();
  const r = await post("/incoming-transfer", { networkId: "trc20", toAddress, amountUsdt: send });
  expect(r.status).toBe(200);
  await page.reload();
  await page.getByRole("button", { name: `Record for ${reference}` }).click();
  await expect(page.getByTestId("flash-msg")).toContainText("Deposit recorded");
  await page.goto(`/admin/orders/${reference}`);
  await expect(page.getByTestId("admin-order-status")).toHaveText("DEPOSIT_RECEIVED");
}

const createOrder = async (page: Page, over: Record<string, unknown> = {}) => {
  const r = await page.request.post("/api/orders", {
    headers: { origin: BASE },
    data: { usdt: "1000", networkId: "trc20", payoutMethod: "bank", customerName: "Jane Visitor", customerContact: "jane@example.com", payoutDetails: { bankName: "BCA", accountNumber: "1234567890", accountHolder: "Jane Visitor" }, ...over },
  });
  expect(r.status(), await r.text()).toBe(201);
  return (await r.json()) as { reference: string; quote: { payoutIdr: string; serviceFeeIdr: string } };
};

test("anonymous visitors are bounced to login, and admin pages are uncacheable and noindex", async ({ page, request }) => {
  for (const p of ["/admin", "/admin/orders", "/admin/settings", "/admin/audit"]) {
    await page.goto(p);
    await expect(page).toHaveURL(/\/admin\/login$/);
  }
  const r = await request.get("/admin/login");
  expect(r.headers()["cache-control"]).toContain("no-store");
  expect(r.headers()["x-robots-tag"]).toContain("noindex");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("wrong credentials give one generic message; staff need the authenticator code", async ({ page }) => {
  const s = await secrets();
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("owner@locax.test");
  await page.getByLabel("Password").fill("totally wrong password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByTestId("flash-error")).toHaveText("Invalid credentials.");
  await page.getByLabel("Email").fill("nobody@locax.test");
  await page.getByLabel("Password").fill(s.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByTestId("flash-error")).toHaveText("Invalid credentials.");
  await page.getByLabel("Email").fill("ops@locax.test");
  await page.getByLabel("Password").fill(s.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByTestId("flash-error")).toHaveText("Enter your authenticator code.");
});

test("accounts lock after repeated failures", async ({ page }) => {
  const s = await secrets();
  for (let i = 0; i < 5; i++) {
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill("lock@locax.test");
    await page.getByLabel("Password").fill(`wrong-password-${i}-xx`);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByTestId("flash-error")).toBeVisible();
  }
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("lock@locax.test");
  await page.getByLabel("Password").fill(s.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByTestId("flash-error")).toContainText("temporarily locked");
});

test("dashboard shows ordering state and live market diagnostics from the worker", async () => {
  const page = await owner.newPage();
  await page.goto("/admin");
  await expect(page.getByTestId("admin-user")).toContainText("owner@locax.test (owner)");
  await expect(page.getByTestId("orders-state")).toContainText("Admin switch: ON");
  await expect(page.getByTestId("orders-state")).toContainText("Server flag: ON");
  await expect(page.getByTestId("rate-summary")).toContainText(/OK|DEGRADED/, { timeout: 15_000 });
  await expect(page.getByTestId("rate-summary")).toContainText("indodax");
  await page.close();
});

test("viewer can read orders but not change anything or reach settings", async () => {
  const page = await viewer.newPage();
  await page.goto("/admin/orders");
  await expect(page.getByTestId("orders-table")).toBeVisible();
  await expect(page.getByRole("link", { name: "Settings" })).toHaveCount(0);
  await page.goto("/admin/settings");
  await expect(page).toHaveURL(/\/admin\?denied=1/);
  await expect(page.getByTestId("flash-error")).toContainText("do not have permission");
  const ord = await createOrder(page);
  await page.goto(`/admin/orders/${ord.reference}`);
  await expect(page.getByText("Actions")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Reveal payout/ })).toHaveCount(0);
  await page.close();
});

test("operator runs an order end to end; payout details reveal is audited; settings are off-limits", async () => {
  const page = await ops.newPage();
  const ord = await createOrder(page);
  await page.goto(`/admin/orders/${ord.reference}`);
  await expect(page.getByTestId("admin-order-status")).toHaveText("PENDING_DEPOSIT");
  await recordFromChain(page, ord.reference);
  for (const [btn, status] of [["Mark Under review", "UNDER_REVIEW"], ["Mark Approved", "APPROVED"], ["Mark Paying out", "PAYING_OUT"], ["Mark Completed", "COMPLETED"]] as const) {
    await page.getByRole("button", { name: btn }).click();
    await expect(page.getByTestId("admin-order-status")).toHaveText(status);
  }
  await expect(page.getByTestId("order-history")).toContainText("DEPOSIT_RECEIVED → UNDER_REVIEW");
  await expect(page.getByTestId("order-history")).toContainText("ops@locax.test");
  await page.getByRole("button", { name: /Reveal payout details/ }).click();
  await expect(page.getByTestId("payout-details")).toContainText("1234567890");
  // phones: orders read as cards and nothing pushes the page sideways
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/admin/orders");
  await expect(page.getByRole("link", { name: new RegExp(ord.reference) }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`/admin/orders/${ord.reference}`);
  await page.goto("/admin/settings");
  await expect(page).toHaveURL(/denied=1/);
  await page.close();

  const o = await owner.newPage();
  await o.goto("/admin/audit");
  await expect(o.getByTestId("audit-table")).toContainText("payout.reveal");
  await expect(o.getByTestId("audit-table")).toContainText(ord.reference);
  await o.close();
});

test("owner changes pricing: new orders use it, existing quotes stay locked; invalid pricing is refused", async () => {
  const o = await owner.newPage();
  const before = await createOrder(o);
  await o.goto("/admin/settings");
  const f = o.locator('form[aria-label="Pricing"]');
  await f.getByLabel("Service percent").fill("100");
  await f.getByRole("button", { name: "Save pricing" }).click();
  await expect(o.getByTestId("flash-error")).toContainText(/invalid/i);
  await f.getByLabel("Service percent").fill("3");
  await f.getByLabel("Rate spread (%)").fill("1");
  await f.getByRole("button", { name: "Save pricing" }).click();
  await expect(o.getByTestId("flash-msg")).toContainText("Pricing saved");
  const after = await createOrder(o);
  expect(before.quote).toMatchObject({ serviceFeeIdr: "330000", spreadIdr: "115500" });
  expect(after.quote).toMatchObject({ serviceFeeIdr: "495000", spreadIdr: "165000", spreadPercent: "1" });
  const again = await (await o.request.get(`/api/orders/${before.reference}`)).json();
  expect(again.quote).toMatchObject({ serviceFeeIdr: "330000", spreadIdr: "115500" });
  // the customer calculator follows the admin setting
  await o.goto("/en");
  await expect(o.locator("#fees").getByText("Rate spread (1%)")).toBeAttached();
  await o.goto("/admin/settings");
  await o.locator('form[aria-label="Pricing"]').getByLabel("Rate spread (%)").fill("0.7");
  await o.locator('form[aria-label="Pricing"]').getByLabel("Service percent").fill("2");
  await o.locator('form[aria-label="Pricing"]').getByRole("button", { name: "Save pricing" }).click();
  await expect(o.getByTestId("flash-msg")).toContainText("Pricing saved");
  await o.close();
});

test("networks: invalid or unchecksummed TRON addresses are refused and an address change needs confirmation", async () => {
  const o = await owner.newPage();
  await o.goto("/admin/networks");
  const f = o.locator('form[aria-label="trc20"]');
  await f.getByLabel("Deposit address").fill("TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6x"); // wrong checksum
  await f.getByLabel("Confirm address change").fill("Lj6x");
  await f.getByRole("button", { name: /Save TRON/ }).click();
  await expect(o.getByTestId("flash-error")).toContainText("not a valid TRC-20 address");
  const good = "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t";
  await o.locator('form[aria-label="trc20"]').getByLabel("Deposit address").fill(good);
  await o.locator('form[aria-label="trc20"]').getByRole("button", { name: /Save TRON/ }).click();
  await expect(o.getByTestId("flash-error")).toContainText("needs confirmation");
  await o.locator('form[aria-label="trc20"]').getByLabel("Deposit address").fill(good);
  await o.locator('form[aria-label="trc20"]').getByLabel("Confirm address change").fill(good.slice(-6));
  await o.locator('form[aria-label="trc20"]').getByRole("button", { name: /Save TRON/ }).click();
  await expect(o.getByTestId("flash-msg")).toContainText("saved");
  // BEP-20 cannot be enabled without an address
  const b = o.locator('form[aria-label="bep20"]');
  await b.getByLabel("Enabled for orders").check();
  await b.getByRole("button", { name: /Save BNB/ }).click();
  await expect(o.getByTestId("flash-error")).toContainText("without a deposit address");
  // restore the harness address so later tests still work
  await o.goto("/admin/networks");
  await o.close();
});

test("rate source settings reach the market worker (manual pin to Tokocrypto), then reset", async () => {
  const o = await owner.newPage();
  await o.goto("/admin/settings");
  const f = o.locator('form[aria-label="Rate source"]');
  await f.locator('select[name="primary"]').selectOption("tokocrypto");
  await f.locator('select[name="mode"]').selectOption("manual");
  await f.getByRole("button", { name: "Save rate settings" }).click();
  await expect(o.getByTestId("flash-msg")).toContainText("Rate settings saved");
  await expect.poll(async () => (await (await o.request.get("/api/rate")).json()).source, { timeout: 20_000 }).toBe("tokocrypto");
  await o.goto("/admin");
  await expect(o.getByTestId("rate-summary")).toContainText("tokocrypto");
  await o.goto("/admin/settings");
  await o.locator('form[aria-label="Rate source"]').getByRole("button", { name: "Reset to environment defaults" }).click();
  await expect(o.getByTestId("flash-msg")).toContainText("reset");
  await expect.poll(async () => (await (await o.request.get("/api/rate")).json()).source, { timeout: 20_000 }).toBe("indodax");
  await o.close();
});

test("turning ordering on needs the typed confirmation; off applies immediately to customers", async () => {
  const o = await owner.newPage();
  await o.goto("/admin/settings");
  await o.getByRole("button", { name: "Turn ordering OFF" }).click();
  await expect(o.getByTestId("flash-msg")).toContainText("Orders switch is OFF");
  expect((await o.request.post("/api/orders", { headers: { origin: BASE }, data: { usdt: "100", networkId: "trc20", payoutMethod: "bank", customerName: "Jane Visitor", customerContact: "jane@example.com", payoutDetails: { bankName: "BCA", accountNumber: "1234567890", accountHolder: "J" } } })).status()).toBe(403);
  await o.getByRole("button", { name: "Turn ordering ON" }).click();
  await expect(o.getByTestId("flash-error")).toContainText('Type "OPEN ORDERS"');
  await o.getByLabel('Type "OPEN ORDERS" to confirm').fill("OPEN ORDERS");
  await o.getByRole("button", { name: "Turn ordering ON" }).click();
  await expect(o.getByTestId("flash-msg")).toContainText("Orders switch is ON");
  await o.close();
});

test("logout ends the session", async ({ browser }) => {
  const s = await secrets();
  const ctx = await browser.newContext({ baseURL: BASE });
  const page = await ctx.newPage();
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("viewer2@locax.test");
  await page.getByLabel("Password").fill(s.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/admin$/);
  const cookies = await ctx.cookies();
  const session = cookies.find((c) => c.name === "locax_admin")!;
  expect(session.httpOnly).toBe(true);
  expect(session.sameSite).toBe("Strict");
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/admin\/login/);
  // replaying the old cookie must not work
  await ctx.addCookies([session]);
  await page.goto("/admin/orders");
  await expect(page).toHaveURL(/\/admin\/login/);
  await ctx.close();
});

test("support Telegram set in Admin shows on the home panel, footer and order page; removing it hides it", async ({ browser }) => {
  const page = await owner.newPage();
  await page.goto("/admin/settings");
  const form = page.getByRole("form", { name: "Support contact" });
  await form.getByLabel("Telegram username").fill("not a name!");
  await form.getByRole("button", { name: "Save Telegram" }).click();
  await expect(page.getByText("That is not a Telegram username")).toBeVisible();
  await form.getByLabel("Telegram username").fill("https://t.me/locax_support");
  await form.getByRole("button", { name: "Save Telegram" }).click();
  await expect(page.getByTestId("support-telegram")).toContainText("@locax_support");

  const visitor = await browser.newPage({ baseURL: BASE });
  await visitor.goto("/en");
  await expect(visitor.getByTestId("cta-panel").getByRole("link", { name: /Open Telegram/ })).toHaveAttribute("href", "https://t.me/locax_support");
  await expect(visitor.locator("footer").getByRole("link", { name: "Telegram" })).toHaveAttribute("href", "https://t.me/locax_support");
  await expect(visitor.getByRole("link", { name: "Chat on Telegram" })).toHaveAttribute("href", "https://t.me/locax_support");

  await page.goto("/admin/settings");
  await page.getByRole("form", { name: "Support contact" }).getByRole("button", { name: "Remove from site" }).click();
  await expect(page.getByTestId("support-telegram")).toContainText("No support contact");
  await visitor.reload();
  await expect(visitor.getByTestId("cta-panel")).toBeVisible();
  await expect(visitor.getByRole("link", { name: /(Open|Chat on) Telegram/ })).toHaveCount(0);
  await visitor.close();
  await page.close();
});

test("WhatsApp button: opens the number set in Admin without showing it; removing it hides the button", async ({ browser }) => {
  const page = await owner.newPage();
  await page.goto("/admin/settings");
  const form = page.getByRole("form", { name: "WhatsApp button" });
  await form.getByLabel("WhatsApp number").fill("0771891854");
  await form.getByRole("button", { name: "Save WhatsApp" }).click();
  await expect(page.getByText("That is not a WhatsApp number")).toBeVisible();
  await form.getByLabel("WhatsApp number").fill("+62 812-3456-7890");
  await form.getByRole("button", { name: "Save WhatsApp" }).click();
  await expect(page.getByTestId("support-whatsapp")).toContainText("+6281234567890");

  const visitor = await browser.newPage({ baseURL: BASE });
  await visitor.goto("/en");
  await expect(visitor.getByRole("link", { name: "Chat on WhatsApp" })).toHaveAttribute("href", "/api/whatsapp");
  expect(await visitor.content()).not.toContain("6281234567890");
  const r = await visitor.request.get("/api/whatsapp", { maxRedirects: 0 });
  expect(r.status()).toBe(302);
  expect(r.headers().location).toBe("https://wa.me/6281234567890");

  await page.getByRole("form", { name: "WhatsApp button" }).getByRole("button", { name: "Remove button" }).click();
  await expect(page.getByTestId("support-whatsapp")).toContainText("No WhatsApp button");
  await visitor.reload();
  await expect(visitor.getByRole("link", { name: "Chat on WhatsApp" })).toHaveCount(0);
  await visitor.close();
  await page.close();
});

test("promos: owner creates one, a visitor applies it in the calculator and orders; once per contact; batch codes and CSV", async ({ browser }) => {
  const page = await owner.newPage();
  await page.goto("/admin/promos");
  const form = page.getByRole("form", { name: "New promo" });
  await form.getByLabel("Title").fill("Welcome Bali");
  await form.getByLabel("Percent of the service fee").fill("100");
  await form.getByLabel("Code", { exact: true }).fill("welcome100");
  await form.getByRole("button", { name: "Create promo" }).click();
  await expect(page.getByTestId("flash-msg")).toContainText("Promo created");
  await expect(page.getByTestId("promo-title")).toHaveText("Welcome Bali");
  await expect(page.getByTestId("promo-codes")).toContainText("WELCOME100");

  // the visitor: apply in the calculator, the service fee comes back as its own line
  const v = await browser.newPage({ baseURL: BASE });
  await v.goto("/en");
  const calc = v.getByRole("region", { name: "Exchange calculator" });
  await calc.getByRole("button", { name: "Have a promo code?" }).click();
  await calc.getByLabel("Promo code").fill("nope1");
  await calc.getByRole("button", { name: "Apply" }).click();
  await expect(calc.getByText("We don't know this code")).toBeVisible();
  await calc.getByLabel("Promo code").fill("welcome100");
  await calc.getByRole("button", { name: "Apply" }).click();
  await expect(calc.getByTestId("promo-applied")).toContainText("Welcome Bali");
  await expect(calc.getByTestId("promo-applied")).toContainText("+Rp330,000");
  await expect(calc.getByText("Rp16,351,500").first()).toBeVisible();

  // carried into the order and locked there
  const ord = await createOrder(v, { promoCode: "WELCOME100" });
  expect(ord.quote.payoutIdr).toBe("16351500");
  const again = await v.request.post("/api/orders", { headers: { origin: BASE }, data: { usdt: "1000", networkId: "trc20", payoutMethod: "bank", customerName: "Jane Visitor", customerContact: "JANE@example.com", payoutDetails: { bankName: "BCA", accountNumber: "1234567890", accountHolder: "Jane Visitor" }, promoCode: "welcome100" } });
  expect(again.status()).toBe(400);
  expect((await again.json()).detail.reason).toBe("ALREADY_USED");

  // the order form says why and lets the customer go on without it
  await v.goto("/en/exchange/order?usdt=1000&network=trc20&method=bank&promo=WELCOME100");
  await v.getByLabel("Full name").fill("Jane Visitor");
  await v.getByLabel("Email or WhatsApp").fill("jane@example.com");
  await v.getByRole("radiogroup", { name: "Bank" }).getByRole("radio", { name: "BCA" }).check();
  await v.getByLabel("Account number").fill("1234567890");
  await v.getByLabel("Account holder name").fill("Jane Visitor");
  for (const box of await v.getByRole("checkbox").all()) await box.check();
  await v.getByRole("button", { name: "Create order and lock quote" }).click();
  await expect(v.getByText("You have already used this promo.")).toBeVisible();
  await v.getByRole("button", { name: "Continue without the promo" }).click();
  await v.getByRole("button", { name: "Create order and lock quote" }).click();
  await v.waitForURL(/\/en\/order\/LX-/);
  await v.close();

  // the promo page lists the order; a batch of unique codes downloads as CSV
  await page.reload();
  await expect(page.getByText(ord.reference)).toBeVisible();
  await page.goto("/admin/promos");
  const f2 = page.getByRole("form", { name: "New promo" });
  await f2.getByLabel("Title").fill("Partner hotel");
  await f2.getByText("IDR", { exact: true }).click();
  await f2.getByLabel("IDR bonus").fill("50000");
  await f2.getByText("Unique codes").click();
  await f2.getByLabel("How many codes").fill("3");
  await f2.getByRole("button", { name: "Create promo" }).click();
  await expect(page.getByTestId("promo-codes").locator("li")).toHaveCount(3);
  const csv = await (await page.request.get(new URL(page.url()).pathname + "/codes.csv")).text();
  expect(csv.trim().split("\n")).toHaveLength(4);
  expect(csv).toMatch(/^code,single_use,used,created_at\n[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4},true,false,/);
  await page.close();
});

test("customers: owner adjusts a balance with a reason (audited); a viewer only reads", async () => {
  const email = `adj-${Date.now()}@example.com`;
  const { id } = (await (await post("/seed-customer", { email })).json()) as { id: string };
  const page = await owner.newPage();
  await page.goto(`/admin/customers?q=${encodeURIComponent(email)}`);
  await page.getByRole("link", { name: email }).click();
  await expect(page).toHaveURL(new RegExp(`/admin/customers/${id}`));
  await page.getByRole("radio", { name: /Compensation/ }).check();
  await page.getByLabel("Amount (IDR, use - to take away)").fill("12050");
  await page.getByRole("textbox", { name: "Reason" }).fill("goodwill for a slow payout");
  await page.getByRole("button", { name: "Save adjustment" }).click();
  await expect(page.getByTestId("customer-balance")).toHaveText("Rp12,050");
  await expect(page.getByTestId("customer-ledger")).toContainText("goodwill for a slow payout");
  await expect(page.getByTestId("customer-ledger")).toContainText("Adjustment: Compensation");
  await page.goto("/admin/audit");
  await expect(page.getByText("balance.adjust").first()).toBeVisible();
  await page.close();

  const v = await viewer.newPage();
  await v.goto(`/admin/customers/${id}`);
  await expect(v.getByTestId("customer-balance")).toHaveText("Rp12,050");
  await expect(v.getByRole("button", { name: "Save adjustment" })).toHaveCount(0);
  await v.close();
});

test("withdrawals: the queue shows requests with a badge; reject returns the money, paid needs a reference", async () => {
  const email = `wd-${Date.now()}@example.com`;
  const a = (await (await post("/seed-customer", { email, balanceIdr: "50000", withdrawIdr: "20000" })).json()) as { id: string; withdrawalId: string };
  const page = await ops.newPage();
  await page.goto("/admin/withdrawals");
  await expect(page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: /Withdrawals/ })).toContainText(/\d/);
  const row = page.getByTestId(`withdrawal-${a.withdrawalId}`);
  await expect(row).toContainText(email);
  await expect(row).toContainText("Rp20,000");
  await row.getByRole("button", { name: "Reveal details" }).click();
  await expect(row).toContainText("08123456789");
  await row.getByLabel("Reason (the customer sees it)").fill("wrong phone number");
  await row.getByRole("button", { name: "Reject" }).click();
  await row.getByRole("button", { name: /Click again/ }).click();
  await expect(page.getByText("Withdrawal rejected")).toBeVisible();
  await page.goto(`/admin/customers/${a.id}`);
  await expect(page.getByTestId("customer-balance")).toHaveText("Rp50,000");

  const b = (await (await post("/seed-customer", { email: `wd2-${Date.now()}@example.com`, balanceIdr: "30000", withdrawIdr: "30000" })).json()) as { withdrawalId: string };
  await page.goto("/admin/withdrawals");
  const row2 = page.getByTestId(`withdrawal-${b.withdrawalId}`);
  await row2.getByLabel("Transfer reference").fill("GOPAY-7781");
  await row2.getByRole("button", { name: "Mark paid" }).click();
  await expect(page.getByText("Withdrawal marked paid")).toBeVisible();
  await page.goto("/admin/withdrawals?status=PAID");
  await expect(page.getByTestId(`withdrawal-${b.withdrawalId}`)).toContainText("GOPAY-7781");
  await page.close();
});

test("payout methods: owner switches ATM off, the calculator stops offering it and orders are refused; viewers cannot change it", async ({ browser }) => {
  const page = await owner.newPage();
  await page.goto("/admin/settings");
  const panel = page.getByRole("form", { name: "Payout methods" });
  await panel.getByLabel("ATM cardless").uncheck();
  await panel.getByRole("button", { name: "Save payout methods" }).click();
  await expect(page.getByText("Payout methods saved")).toBeVisible();
  try {
    const visitor = await browser.newPage({ baseURL: BASE });
    await visitor.goto("/en");
    const calc = visitor.getByRole("region", { name: "Exchange calculator" });
    await expect(calc.getByRole("radio", { name: "Bank transfer" })).toBeVisible();
    await expect(calc.getByRole("radio", { name: "ATM cardless" })).toHaveCount(0);
    const r = await visitor.request.post("/api/orders", { headers: { origin: BASE }, data: { usdt: "100", networkId: "trc20", customerName: "Jane Visitor", customerContact: "jane@example.com", payoutMethod: "atm", payoutDetails: { bank: "BCA", phoneNumber: "08123456789", acceptsTerms: true } } });
    expect(r.status()).toBe(409);
    expect((await r.json()).error).toBe("METHOD_UNAVAILABLE");
    await visitor.close();

    const v = await viewer.newPage();
    await v.goto("/admin/settings");
    await expect(v).not.toHaveURL(/\/admin\/settings$/);
    await v.close();
  } finally {
    await page.goto("/admin/settings");
    await page.getByRole("form", { name: "Payout methods" }).getByLabel("ATM cardless").check();
    await page.getByRole("form", { name: "Payout methods" }).getByRole("button", { name: "Save payout methods" }).click();
    await expect(page.getByText("Payout methods saved")).toBeVisible();
    await page.close();
  }
});

test("finance: a completed order shows with its locked deposit rate; the owner keeps an append-only cash book and exports it; staff cannot see it", async () => {
  const op = await ops.newPage();
  const ord = await createOrder(op);
  await recordFromChain(op, ord.reference);
  for (const [btn, status] of [["Mark Under review", "UNDER_REVIEW"], ["Mark Approved", "APPROVED"], ["Mark Paying out", "PAYING_OUT"], ["Mark Completed", "COMPLETED"]] as const) {
    await op.getByRole("button", { name: btn }).click();
    await expect(op.getByTestId("admin-order-status")).toHaveText(status);
  }
  await expect(op.getByRole("link", { name: "Finance" })).toHaveCount(0);
  await op.goto("/admin/finance");
  await expect(op).toHaveURL(/denied=1/);
  expect((await op.request.get("/admin/finance/export")).status()).toBe(403);
  await op.close();

  const page = await owner.newPage();
  await page.goto("/admin");
  await page.getByRole("link", { name: "Finance" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Finance" })).toBeVisible();
  const row = page.getByRole("row").filter({ hasText: ord.reference });
  await expect(row).toBeVisible();
  await expect(row).not.toContainText("estimate");
  await expect(page.getByRole("table").first()).toContainText("Bank transfer");

  const form = page.getByRole("form", { name: "Add cash entry" });
  await form.getByLabel("Category").selectOption("operational");
  await form.getByLabel("Amount (Rp)").fill("250.000");
  await form.getByLabel("Note").fill("Sewa kantor e2e");
  await form.getByRole("button", { name: "Add entry" }).click();
  await expect(page.getByTestId("flash-msg")).toContainText("Entry added");
  const entry = page.getByTestId("cash-entry").filter({ hasText: "Sewa kantor e2e" }).first();
  await expect(entry).toContainText("−Rp250,000");
  await entry.getByRole("button", { name: "Void" }).click();
  await entry.getByRole("button", { name: "Click again to void" }).click();
  await expect(page.getByTestId("flash-msg")).toContainText("voided");
  await expect(page.getByTestId("cash-entry").filter({ hasText: "Correction: Sewa kantor e2e" })).toContainText("+Rp250,000");
  await expect(page.getByTestId("cash-entry").filter({ hasText: "Sewa kantor e2e" }).getByRole("button", { name: "Void" })).toHaveCount(0);

  const csv = await page.request.get("/admin/finance/export?p=month");
  expect(csv.status()).toBe(200);
  expect(csv.headers()["content-type"]).toContain("text/csv");
  const body = await csv.text();
  expect(body).toContain("Correction: Sewa kantor e2e");
  expect(body).toContain(ord.reference);
  await page.close();
});

test("finance reports: finance staff create a frozen report, download Excel and PDF, and verify files against the server; operators cannot", async ({ browser }) => {
  const fin = await signIn(browser, "finance@locax.test", (await secrets()).totp.finance);
  const page = await fin.newPage();
  await page.goto("/admin");
  await expect(page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Settings" })).toHaveCount(0);
  await page.getByRole("link", { name: "Finance" }).click();
  await page.getByRole("button", { name: "Create report" }).click();
  await expect(page.getByTestId("flash-msg")).toContainText(/Report LXF-\d{4}-\d{2}-\d{4} created/);
  const number = (await page.getByTestId("report-row").first().locator(".font-mono").first().textContent())!.trim();

  const xlsx = await page.request.get(`/admin/finance/reports/${number}/xlsx`);
  expect(xlsx.status()).toBe(200);
  expect(xlsx.headers()["content-type"]).toContain("spreadsheetml");
  const pdf = await page.request.get(`/admin/finance/reports/${number}/pdf`);
  expect(pdf.status()).toBe(200);
  expect((await pdf.body()).subarray(0, 4).toString()).toBe("%PDF");

  await page.goto(`/admin/finance/verify?number=${number}`);
  await expect(page.getByTestId("report-record")).toContainText("Archive intact");

  const original = await xlsx.body();
  const upload = page.getByRole("form", { name: "Verify an Excel file" });
  await upload.locator('input[type="file"]').setInputFiles({ name: `${number}.xlsx`, mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", buffer: original });
  await upload.getByRole("button", { name: "Check file" }).click();
  await expect(page.getByTestId("verify-result")).toContainText(`Matches the server record of ${number}`);

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(original as never);
  wb.getWorksheet("Summary")!.eachRow((row) => {
    if (row.getCell(1).value === "Net profit") row.getCell(2).value = 123456789;
  });
  const edited = Buffer.from(await wb.xlsx.writeBuffer());
  await upload.locator('input[type="file"]').setInputFiles({ name: "edited.xlsx", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", buffer: edited });
  await upload.getByRole("button", { name: "Check file" }).click();
  await expect(page.getByTestId("verify-result")).toContainText("1 difference");
  await expect(page.getByTestId("verify-result")).toContainText("123456789");
  await page.close();
  await fin.close();

  const op = await ops.newPage();
  expect((await op.request.get(`/admin/finance/reports/${number}/pdf`)).status()).toBe(403);
  await op.goto("/admin/finance/reports");
  await expect(op).toHaveURL(/denied=1/);
  await op.close();

  const o = await owner.newPage();
  await o.goto("/admin/audit");
  for (const a of ["report.create", "report.download", "report.verify"]) await expect(o.getByTestId("audit-table")).toContainText(a);
  await o.close();
});

test("dashboard insights: the owner sees growth, busy times, outcomes and the service mix; periods switch; operators do not see them", async () => {
  const page = await owner.newPage();
  await page.goto("/admin");
  const insights = page.getByRole("region", { name: "Business insights" });
  await expect(insights.getByRole("heading", { name: "Business growth" })).toBeVisible();
  await expect(insights.getByRole("heading", { name: "Busy and quiet times" })).toBeVisible();
  await expect(insights.getByRole("heading", { name: "Order outcomes" })).toBeVisible();
  await expect(insights.getByRole("heading", { name: "Service mix" })).toBeVisible();
  await insights.getByRole("tab", { name: "Orders" }).click();
  await expect(insights.getByRole("tab", { name: "Orders" })).toHaveAttribute("aria-selected", "true");
  const chart = insights.getByRole("group", { name: /Orders by day/ });
  await chart.focus();
  await page.keyboard.press("End");
  await expect(insights.locator("[aria-live=polite]").first()).not.toHaveText("");
  if (process.env.SHOT_DIR) {
    await page.setViewportSize({ width: 1280, height: 2200 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${process.env.SHOT_DIR}/insights.png`, fullPage: true });
  }
  await insights.getByRole("link", { name: "12 months" }).click();
  await expect(page).toHaveURL(/range=12m/);
  await expect(insights.getByText("(last 90 days)")).toBeVisible();
  await page.close();

  const op = await ops.newPage();
  await op.goto("/admin");
  await expect(op.getByRole("region", { name: "Business insights" })).toHaveCount(0);
  await op.close();
});

test("admins page: the owner changes a password or role and that admin is signed out; operators cannot open it; the owner cannot change their own role", async ({ browser }) => {
  const s = await secrets();
  // A TOTP code works once per 30 s step and the finance reports test used this step's code: wait for the next one.
  await new Promise((r) => setTimeout(r, 30_000 - (Date.now() % 30_000) + 500));
  const fin = await signIn(browser, "finance@locax.test", s.totp.finance);
  const finPage = await fin.newPage();
  await finPage.goto("/admin");
  await expect(finPage).toHaveURL(/\/admin$/);

  const op = await ops.newPage();
  await op.goto("/admin/users");
  await expect(op).toHaveURL(/denied=1/);
  await op.close();

  const page = await owner.newPage();
  await page.goto("/admin/users");
  await expect(page.getByRole("heading", { name: "Admins" })).toBeVisible();
  await expect(page.getByRole("form", { name: "Role of owner@locax.test" }).getByRole("combobox")).toBeDisabled();

  const pwForm = () => page.getByRole("form", { name: "Password of finance@locax.test" });
  const setPassword = async (pw: string, again = pw) => {
    await pwForm().getByLabel("New password").fill(pw);
    await pwForm().getByLabel("Repeat it").fill(again);
    await pwForm().getByRole("button", { name: /Change password/ }).click();
  };

  await setPassword("a brand new passphrase", "a different passphrase");
  await expect(page.getByTestId("flash-error")).toContainText("do not match");
  await finPage.goto("/admin");
  await expect(finPage).toHaveURL(/\/admin$/); // a failed change signs nobody out

  await setPassword("a brand new passphrase");
  await expect(page.getByTestId("flash-msg")).toContainText("Password changed for finance@locax.test");
  await finPage.goto("/admin");
  await expect(finPage).toHaveURL(/\/admin\/login$/);

  // put the shared test password back for the other specs
  await setPassword(s.password);
  await expect(page.getByTestId("flash-msg")).toContainText("Password changed");

  const roleForm = () => page.getByRole("form", { name: "Role of finance@locax.test" });
  await roleForm().getByRole("combobox").selectOption("viewer");
  await roleForm().getByRole("button", { name: "Change role" }).click();
  await expect(page.getByTestId("flash-msg")).toContainText("Role changed for finance@locax.test");
  await roleForm().getByRole("combobox").selectOption("finance");
  await roleForm().getByRole("button", { name: "Change role" }).click();
  await expect(page.getByTestId("flash-msg")).toContainText("Role changed");

  await page.goto("/admin/audit");
  await expect(page.getByText("admin.password").first()).toBeVisible();
  await expect(page.getByText("admin.role").first()).toBeVisible();
  await page.close();
  await fin.close();
});
