import { expect, test } from "@playwright/test";

const paths = ["", "/kuta", "/denpasar", "/rate", "/cash-in-bali", "/guide", "/track", "/terms", "/privacy", "/risk-disclosure"];
const locales = ["en", "ru", "zh", "ja"];

for (const locale of locales) {
  for (const p of paths) {
    test(`${locale}${p || "/"} loads, has one h1, no overflow, no console errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(e.message));
      const res = await page.goto(`/${locale}${p}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, "horizontal overflow in px").toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }
}

test("root redirects to /en and unknown locale is a 404", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
  const res = await page.goto("/xx/terms");
  expect(res?.status()).toBe(404);
});

test("the old pages land on the one page and keep a shared selection", async ({ page }) => {
  for (const old of ["/en/exchange", "/en/how-it-works", "/en/faq", "/en/contact", "/en/about", "/en/locations", "/en/locations/canggu"]) {
    await page.goto(old);
    await expect(page, old).toHaveURL(/\/en$/);
  }
  await page.goto("/id/exchange?usdt=100");
  await expect(page).toHaveURL(/\/en\?usdt=100$/);
  await expect(page.getByRole("region", { name: "Exchange calculator" }).getByLabel("You send")).toHaveValue("100");
});

test.describe("calculator (demo rate)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/en");
  });

  test("default 1,000 USDT matches the brief's illustrative example, line by line on the fee board", async ({ page }) => {
    const calc = page.getByRole("region", { name: "Exchange calculator" });
    // 16,500,000 converted, 0.7% rate spread 115,500, 2% service 330,000, network 33,000
    await expect(calc.getByText("Rp16,021,500").first()).toBeVisible();
    await expect(calc.getByTestId("fee-bar")).toContainText("Rate spread");
    const board = page.locator("#fees");
    await expect(board.getByText("Rate spread (0.7%)")).toBeAttached();
    for (const v of ["Rp16,500,000", "−Rp115,500", "−Rp330,000", "−Rp33,000", "Rp16,021,500", "Rp50,000"]) await expect(board.getByText(v, { exact: true }).first()).toBeAttached();
  });

  test("is clearly marked as a demo and never shows a live badge", async ({ page }) => {
    await expect(page.getByText("Demo rate, not live").first()).toBeVisible();
    await expect(page.getByText(/^live rate$/i)).toHaveCount(0);
  });

  test("recalculates for another amount, on the calculator and the fee board", async ({ page }) => {
    const calc = page.getByRole("region", { name: "Exchange calculator" });
    await calc.getByLabel("You send").fill("100");
    // 100 x 16,500 = 1,650,000 ; spread 0.7% 11,550 ; fee 33,000 ; network 2 USDT = 33,000 ; payout 1,572,450
    await expect(calc.getByText("Rp1,572,450").first()).toBeVisible();
    await expect(page.locator("#fees")).toContainText("Rp1,650,000");
  });

  test("switching network changes the network fee", async ({ page }) => {
    const calc = page.getByRole("region", { name: "Exchange calculator" });
    await calc.getByLabel("Network", { exact: true }).selectOption({ label: "BNB Smart Chain (BEP-20)" });
    // 0.5 USDT x 16,500 = 8,250 ; payout 16,500,000 - spread 115,500 - 330,000 - 8,250
    await expect(calc.getByText("Rp16,046,250").first()).toBeVisible();
  });

  test("shows limit errors and ignores non-numeric input", async ({ page }) => {
    const calc = page.getByRole("region", { name: "Exchange calculator" });
    const input = calc.getByLabel("You send");
    await input.fill("5");
    await expect(calc.getByRole("alert")).toHaveText("The minimum is 20 USDT.");
    await input.fill("9999");
    await expect(calc.getByRole("alert")).toHaveText("The maximum is 5,000 USDT.");
    await input.fill("0");
    await expect(calc.getByRole("alert")).toHaveText("The minimum is 20 USDT.");
    await input.fill("12abc");
    await expect(input).toHaveValue("12abc");
    await expect(calc.getByRole("alert")).toHaveText("Enter a valid amount, numbers only.");
    await expect(calc.getByRole("button", { name: "See What Happens Next" })).toBeDisabled();
  });

  test("courier fee and the exits appear only for cash delivery", async ({ page }) => {
    const calc = page.getByRole("region", { name: "Exchange calculator" });
    await expect(page.locator("#fees")).toContainText("Courier fee");
    await expect(calc.getByRole("radiogroup", { name: "Delivery area" }).getByRole("radio")).toHaveCount(2);
    await calc.getByRole("radio", { name: "Bank transfer" }).click();
    await expect(page.locator("#fees")).not.toContainText("Courier fee");
    await expect(calc.getByRole("radiogroup", { name: "Delivery area" })).toHaveCount(0);
  });

  test("an exit board sets the delivery area for the whole page", async ({ page }) => {
    const calc = page.getByRole("region", { name: "Exchange calculator" });
    await calc.getByRole("radio", { name: "Bank transfer" }).click();
    await page.locator("#exit-denpasar").getByRole("button", { name: "Choose This Area" }).click();
    await expect(calc.getByRole("radio", { name: /Denpasar/ })).toHaveAttribute("aria-checked", "true");
    await expect(page.locator("#fees")).toContainText("Rp60,000");
    await expect(page).toHaveURL(/area=denpasar/);
  });
});

test("payout digits roll to the new value and the fee split follows", async ({ page }) => {
  await page.goto("/en");
  const calc = page.getByRole("region", { name: "Exchange calculator" });
  await expect(calc.getByTestId("fee-bar")).toContainText("97.1%");
  await expect(calc.getByTestId("fee-bar")).toContainText("0.7%");
  await calc.getByLabel("You send").fill("100");
  await expect(calc.getByText("Rp1,572,450").first()).toBeVisible();
  await expect(calc.getByTestId("fee-bar")).toContainText("95.3%");
  // the drawn strips must show the same digits as the text
  await expect.poll(() => calc.locator(".roll-digit").evaluateAll((els) => els.map((e) => Math.round(-new DOMMatrix(getComputedStyle(e, "::before").transform).m42 / e.clientHeight)).join(""))).toBe("1572450");
});

test("one page: every section is addressable and only Kuta and Denpasar are served", async ({ page }) => {
  await page.goto("/en");
  for (const id of ["calculator", "fees", "route", "exits", "faq"]) await expect(page.locator(`#${id}`)).toHaveCount(1);
  await expect(page.locator("#exits article")).toHaveCount(2);
  await expect(page.locator("#exits")).toContainText("Kuta");
  await expect(page.locator("#exits")).toContainText("Denpasar");
  await expect(page.locator("body")).not.toContainText(/Canggu|Seminyak|Ubud|Uluwatu|Sanur/);
});

test("Russian decimal comma is not read as a bigger amount", async ({ page }) => {
  await page.goto("/ru");
  const input = page.getByRole("region", { name: "Калькулятор обмена" }).getByLabel("Вы отправляете");
  await input.fill("100,5");
  await expect(input).toHaveValue("100,5");
  // 100.5 x 16,500, not 1005 x 16,500
  await expect(page.getByText(/^Rp1\s5\d\d\s\d{3}$/).first()).toBeVisible();
});

test("language switch keeps the page and updates copy", async ({ page, isMobile }) => {
  await page.goto("/en/terms");
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("link", { name: "日本語" }).first().click();
  await expect(page).toHaveURL(/\/ja\/terms$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("利用規約");
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
});

test("mobile menu opens, traps nothing behind it, closes with Escape", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/en");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("link", { name: "Guide" })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Track Order" })).toBeVisible();
  // "visible" is not enough: the menu once rendered clipped to the 64px header
  expect((await menu.boundingBox())!.height).toBe(page.viewportSize()!.height);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
});

test("FAQ items expand", async ({ page }) => {
  await page.goto("/en", { waitUntil: "load" });
  const first = page.locator("#faq details").first();
  await first.locator("summary").click();
  await expect(first).toHaveAttribute("open", "");
  await expect(page.locator("#faq details")).toHaveCount(6);
});

test("closed ordering is not advertised as open", async ({ page }) => {
  await page.goto("/en");
  const body = page.locator("body");
  await expect(body).toContainText("Planned area");
  await expect(body).toContainText("Orders are not open yet");
  await expect(body).not.toContainText(/Accepting orders|Live exchange rates|Track your order online/);
});

test("copy never claims licensing, approval or instant delivery", async ({ page }) => {
  test.setTimeout(120_000); // opens every page in every language
  const banned = /licensed by|ojk[- ]approved|approved by|government[- ]approved|official indonesian|instant(ly)?\b|guaranteed (delivery|speed)/i;
  for (const locale of locales) {
    for (const p of paths) {
      await page.goto(`/${locale}${p}`, { waitUntil: "domcontentloaded" });
      const text = await page.locator("body").innerText();
      expect(text, `${locale}${p}`).not.toMatch(banned);
    }
  }
});

test("robots, sitemap and open graph image are served", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("Disallow: /admin");
  const sitemap = await request.get("/sitemap.xml");
  const xml = await sitemap.text();
  expect(xml).toContain("/ja/terms");
  expect(xml).not.toContain("/faq");
  expect(xml).toMatch(/hreflang="x-default" href="[^"]*\/en\/terms"/);
  expect(await (await request.get("/llms.txt")).text()).toContain("# LocaX");
  const home = await (await request.get("/zh")).text();
  expect(home).toContain("<title>LocaX：巴厘岛 USDT 换印尼盾现金｜库塔·登巴萨</title>");
  expect(home).toContain('"@type":"FinancialService"');
  expect(home).toContain('hrefLang="x-default"');
  const og = await request.get("/en/opengraph-image");
  expect(og.headers()["content-type"]).toContain("image/png");
});

test("logos and favicon are served locally", async ({ request }) => {
  for (const f of ["/brand/logo.svg", "/brand/logo-dark.svg", "/brand/icon.svg", "/icon.svg"]) {
    const r = await request.get(f);
    expect(r.status(), f).toBe(200);
  }
});

test("pages load without console errors or CSP violations", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  for (const path of ["/en", "/ru", "/zh", "/ja", "/en/terms"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
  }
  expect(problems).toEqual([]);
});

test.describe("track order", () => {
  const REF = "LX-7K2M9-QX4TP";
  const field = (page: import("@playwright/test").Page) => page.getByLabel("Order reference");

  test("typing is normalised into the reference format", async ({ page }) => {
    await page.goto("/en/track");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Track your order");
    await field(page).pressSequentially("lx7k2m9qx4tp");
    await expect(field(page)).toHaveValue(REF);
  });

  test("a tap anywhere on the strip edits from the end, never inside the prefix", async ({ page }) => {
    await page.goto("/en/track");
    await field(page).fill(REF);
    const box = (await field(page).boundingBox())!;
    await page.mouse.click(box.x + 8, box.y + box.height / 2);
    await page.keyboard.press("Backspace");
    await expect(field(page)).toHaveValue("LX-7K2M9-QX4T");
    await page.keyboard.type("p");
    await expect(field(page)).toHaveValue(REF);
  });

  test("backspace clears a lone prefix", async ({ page }) => {
    await page.goto("/en/track");
    await field(page).pressSequentially("l");
    await expect(field(page)).toHaveValue("LX-");
    await page.keyboard.press("Backspace");
    await expect(field(page)).toHaveValue("");
  });

  test("pasting an order link fills the reference", async ({ page }) => {
    await page.goto("/en/track");
    await field(page).focus();
    await page.evaluate((text) => {
      const dt = new DataTransfer();
      dt.setData("text/plain", text);
      document.activeElement!.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
    }, `https://example.com/en/order/${REF}?x=1`);
    await expect(field(page)).toHaveValue(REF);
  });

  test("an unknown reference stays on the page with a message", async ({ page }) => {
    await page.route("**/api/orders/*", (r) => r.fulfill({ status: 404, json: { error: "NOT_FOUND" } }));
    await page.goto("/en/track");
    await field(page).fill(REF);
    await page.getByRole("button", { name: "Track Order" }).click();
    await expect(page.getByText("No order with this reference")).toBeVisible();
    await expect(page).toHaveURL(/\/en\/track$/);
    await expect(field(page)).toBeFocused();
  });

  test("too many tries says so and stays", async ({ page }) => {
    await page.route("**/api/orders/*", (r) => r.fulfill({ status: 429, json: { error: "RATE_LIMITED" } }));
    await page.goto("/en/track");
    await field(page).fill(REF);
    await page.getByRole("button", { name: "Track Order" }).click();
    await expect(page.getByText("Too many tries")).toBeVisible();
    await expect(page).toHaveURL(/\/en\/track$/);
  });

  test("a found order opens its status page", async ({ page }) => {
    await page.route("**/api/orders/*", (r) => r.fulfill({ status: 200, json: { reference: REF, status: "PENDING_DEPOSIT" } }));
    await page.goto("/en/track");
    await field(page).fill(REF);
    await page.getByRole("button", { name: "Track Order" }).click();
    await expect(page).toHaveURL(new RegExp(`/en/order/${REF}$`));
  });

  test("orders on this device can be removed", async ({ page }) => {
    await page.addInitScript((ref) => {
      if (sessionStorage.getItem("seeded")) return;
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem("locax.orders", JSON.stringify([{ reference: ref, createdAt: Date.now() }]));
    }, REF);
    await page.route("**/api/orders/*", (r) => r.fulfill({ status: 404, json: { error: "NOT_FOUND" } }));
    await page.goto("/en/track");
    const list = page.getByRole("region", { name: "Orders on this device" });
    await expect(list.getByRole("link", { name: new RegExp(REF) })).toBeVisible();
    await list.getByRole("button", { name: `Remove ${REF} from this device` }).click();
    await expect(list.getByText("Orders you create on this device will appear here.")).toBeVisible();
    await page.reload();
    await expect(list.getByText("Orders you create on this device will appear here.")).toBeVisible();
  });
});

test.describe("beginner guide", () => {
  test("has six chapters and a contents rail", async ({ page }) => {
    await page.goto("/en/guide");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your first exchange, step by step");
    for (const id of ["need", "networks", "address", "amount", "after", "safety"]) await expect(page.locator(`section#${id}`)).toHaveCount(1);
  });

  test("the network matcher works by keyboard and announces the result", async ({ page }) => {
    await page.goto("/en/guide");
    const matcher = page.getByTestId("network-matcher");
    const result = matcher.getByRole("status");
    await expect(result).toHaveText("Same network. Your USDT arrives.");
    const wallet = matcher.getByRole("radiogroup", { name: "Your wallet sends on" });
    await wallet.getByRole("radio", { checked: true }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(result).toHaveText("Different networks. Money sent this way can be lost for good.");
    await page.keyboard.press("ArrowLeft");
    await expect(result).toHaveText("Same network. Your USDT arrives.");
  });

  test("the address check finds the swapped character; the example cannot be selected", async ({ page }) => {
    await page.goto("/en/guide");
    const check = page.getByTestId("address-check");
    await check.getByRole("button", { name: "Compare" }).click();
    await expect(check.getByRole("status")).toContainText("One character in the middle is different");
    const select = await check.getByTestId("example-address").first().evaluate((el) => getComputedStyle(el).userSelect);
    expect(select).toBe("none");
  });
});

test("guide and track are reachable from the footer and the sitemap", async ({ page, request }) => {
  await page.goto("/en/terms");
  const footer = page.locator("footer");
  await expect(footer.getByRole("link", { name: "Guide" })).toHaveAttribute("href", "/en/guide");
  await expect(footer.getByRole("link", { name: "Track Order" })).toHaveAttribute("href", "/en/track");
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).toContain("/en/guide");
  expect(xml).toContain("/ja/track");
});

test("the calculator links first-timers to the guide", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("region", { name: "Exchange calculator" }).getByRole("link", { name: /Read the 5-minute guide/ })).toHaveAttribute("href", "/en/guide");
});

test.describe("sticky call to action", () => {
  test("phones: appears once the calculator is out of view, hides back at it and while typing", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phones only");
    await page.goto("/en");
    const sticky = page.getByTestId("sticky-cta");
    await expect(sticky).toBeHidden();
    await page.locator("#exits").scrollIntoViewIfNeeded();
    await expect(sticky).toBeVisible();
    await expect(sticky).toContainText("Rp");
    await page.locator("#calculator").scrollIntoViewIfNeeded();
    await expect(sticky).toBeHidden();
  });

  test("phones: steps aside for the mid-page panel, which has its own call to action", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phones only");
    await page.goto("/en");
    await page.locator("#exits").scrollIntoViewIfNeeded();
    await expect(page.getByTestId("sticky-cta")).toBeVisible();
    await page.getByTestId("cta-panel").scrollIntoViewIfNeeded();
    await expect(page.getByTestId("sticky-cta")).toBeHidden();
  });

  test("phones: never covers a focused field", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phones only");
    await page.goto("/en");
    await page.locator("#exits").scrollIntoViewIfNeeded();
    const sticky = page.getByTestId("sticky-cta");
    await expect(sticky).toBeVisible();
    await page.evaluate(() => {
      const i = document.createElement("input");
      i.id = "probe";
      document.querySelector("#exits")!.append(i);
      i.focus();
    });
    await expect(sticky).toBeHidden();
  });

  test("desktop: never shown", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop only");
    await page.goto("/en");
    await page.locator("#exits").scrollIntoViewIfNeeded();
    await expect(page.getByTestId("sticky-cta")).toBeHidden();
  });
});

test.describe("polish", () => {
  test("track: an empty device list points to the guide and the calculator", async ({ page }) => {
    await page.goto("/en/track");
    const list = page.getByRole("region", { name: "Orders on this device" });
    await expect(list.getByRole("link", { name: "New to USDT? Read the 5-minute guide" })).toHaveAttribute("href", "/en/guide");
    await expect(list.getByRole("link", { name: "Try Calculator" })).toHaveAttribute("href", "/en#calculator");
  });

  test("track: pasting the second half completes the reference", async ({ page }) => {
    await page.goto("/en/track");
    const f = page.getByLabel("Order reference");
    await f.pressSequentially("7k2m9");
    await page.evaluate(() => {
      const dt = new DataTransfer();
      dt.setData("text/plain", "QX4TP");
      document.activeElement!.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
    });
    await expect(f).toHaveValue("LX-7K2M9-QX4TP");
  });

  test("guide: Compare keeps keyboard focus while it runs", async ({ page }) => {
    await page.goto("/en/guide");
    const btn = page.getByTestId("address-check").getByRole("button", { name: "Compare" });
    await btn.focus();
    await page.keyboard.press("Enter");
    await expect(btn).toBeFocused();
    await expect(page.getByTestId("address-check").getByRole("status")).toContainText("One character");
    await expect(page.getByTestId("address-check").getByRole("button", { name: "Compare Again" })).toBeFocused();
  });

  test("guide (phones): the chapter pill steps aside for the closing call to action and is not a link name", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phones only");
    await page.goto("/en/guide");
    const pill = page.getByTestId("chapter-pill");
    await page.locator("#networks").scrollIntoViewIfNeeded();
    await expect(pill).toBeVisible();
    await expect(pill.getByRole("progressbar")).toHaveCount(0);
    await page.locator(".cta-band").scrollIntoViewIfNeeded();
    await expect(pill).toBeHidden();
  });
});

test("nav: jumping back to the top clears the active section", async ({ page, isMobile }) => {
  test.skip(isMobile, "the section links are in the desktop bar");
  await page.goto("/en");
  await page.locator("#faq").scrollIntoViewIfNeeded();
  await expect(page.locator('nav[aria-label="Main"] [aria-current="location"]')).toHaveCount(1);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(page.locator('nav[aria-label="Main"] [aria-current="location"]')).toHaveCount(0);
});

test.describe("cash area rows", () => {
  test("each area is one heading, its row lights on hover and stays marked once chosen", async ({ page, isMobile }) => {
    await page.goto("/en");
    await expect(page.locator("#exits").getByRole("heading", { level: 3, name: "Denpasar" })).toHaveCount(1);
    if (!isMobile) {
      await page.locator("#exit-denpasar").hover();
      await expect(page.locator("#exit-denpasar")).toHaveAttribute("data-active", "");
    }
    await page.locator("#exit-denpasar").getByRole("button", { name: "Choose This Area" }).click();
    await expect(page.locator("#exit-denpasar")).toHaveAttribute("data-chosen", "");
    await expect(page.locator("#exit-kuta")).not.toHaveAttribute("data-chosen", "");
  });

  test("keyboard focus lights a row too", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop keyboard");
    await page.goto("/en");
    await page.locator("#exit-denpasar").getByRole("button", { name: "Choose This Area" }).focus();
    await expect(page.locator("#exit-denpasar")).toHaveAttribute("data-active", "");
  });
});

test("home: a calm mid-page panel invites to the calculator; no Telegram card without a configured username", async ({ page }) => {
  await page.goto("/en");
  const panel = page.getByTestId("cta-panel");
  await expect(panel.getByRole("heading", { name: "Ready when you are." })).toBeVisible();
  await expect(panel.getByRole("link", { name: "Start Exchange" })).toHaveAttribute("href", "#calculator");
  await expect(page.getByTestId("cta-marquee")).toHaveCount(0);
  await expect(panel.getByRole("link", { name: /Open Telegram/ })).toHaveCount(0);
  const order = await page.evaluate(() => {
    const y = (sel: string) => document.querySelector(sel)!.getBoundingClientRect().top + scrollY;
    return [y("#route"), y('[data-testid="cta-panel"]'), y("#exits")];
  });
  expect(order[0]!).toBeLessThan(order[1]!);
  expect(order[1]!).toBeLessThan(order[2]!);
});

test.describe("hero and fees alignment", () => {
  test("desktop: the hero copy starts level with the calculator, the fee copy level with the fee list", async ({ page, isMobile }) => {
    test.skip(isMobile, "two columns on desktop only");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en");
    const top = (sel: string) => page.locator(sel).first().evaluate((el) => el.getBoundingClientRect().top + scrollY);
    expect(Math.abs((await top(".hero-copy")) - (await top(".calc-panel")))).toBeLessThan(48);
    expect(Math.abs((await top("#fees .section-index")) - (await top("#fees .fee-sum")))).toBeLessThan(48);
  });

  test("the calculator says there are no hidden fees", async ({ page }) => {
    await page.goto("/en");
    await expect(page.getByRole("region", { name: "Exchange calculator" }).getByTestId("no-hidden-fees")).toContainText("No hidden fees");
  });
});

test("the calculator offers cardless ATM withdrawal; choosing it hides the delivery area", async ({ page }) => {
  await page.goto("/en");
  const calc = page.getByRole("region", { name: "Exchange calculator" });
  await calc.getByRole("radio", { name: "ATM cardless" }).click();
  await expect(calc.getByRole("radiogroup", { name: "Delivery area" })).toHaveCount(0);
  await expect(calc.getByRole("radio", { name: "ATM cardless" })).toHaveAttribute("aria-checked", "true");
});

test("demo mode: no promo field (there is no server to check a code), and the word is IDR", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("button", { name: "Have a promo code?" })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Into IDR");
});

test("accounts off (no Clerk keys): no sign-in, account pages 404, ATM shows no split", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("link", { name: "Sign in" })).toHaveCount(0);
  await page.getByRole("region", { name: "Exchange calculator" }).getByRole("radio", { name: "ATM cardless" }).click();
  await expect(page.getByTestId("atm-split")).toHaveCount(0);
  for (const p of ["/en/account", "/en/sign-in", "/en/sso-callback"]) expect((await page.goto(p))?.status()).toBe(404);
});

test("area pages: calculator starts on their area, they link each other, old links land on them", async ({ page, request }) => {
  await page.goto("/en/denpasar");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("USDT to rupiah, cash delivered in Denpasar");
  await expect(page).toHaveTitle("USDT to IDR cash delivery in Denpasar, Bali | LocaX");
  const calc = page.getByRole("region", { name: "Exchange calculator" });
  await expect(calc.getByRole("radio", { name: /Denpasar/ })).toHaveAttribute("aria-checked", "true");
  await page.getByRole("link", { name: "Cash in Kuta" }).first().click();
  await expect(page).toHaveURL(/\/en\/kuta$/);
  const html = await (await request.get("/ja/kuta")).text();
  expect(html).toContain('"@type":"Service"');
  expect(html).toContain('"@type":"BreadcrumbList"');
  await page.goto("/en/locations/kuta");
  await expect(page).toHaveURL(/\/en\/kuta$/);
  await page.goto("/en");
  await page.locator("#exit-kuta").getByRole("link", { name: "Cash delivery in Kuta" }).click();
  await expect(page).toHaveURL(/\/en\/kuta$/);
});
