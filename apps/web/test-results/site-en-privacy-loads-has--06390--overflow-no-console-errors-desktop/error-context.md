# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: site.spec.ts >> en/privacy loads, has one h1, no overflow, no console errors
- Location: e2e/site.spec.ts:8:5

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "eval() is not supported in this environment. If this page was served with a `Content-Security-Policy` header, make sure that `unsafe-eval` is included. React requires eval() in development mode for various debugging features like reconstructing callstacks from a different environment.
+ React will never use eval() in production mode",
+ ]
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - link "Skip to content" [ref=e2] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=e3]:
    - navigation "Main" [ref=e6]:
      - link "LocaX home" [ref=e8] [cursor=pointer]:
        - /url: /en
        - generic [ref=e9]: LocaX
      - list [ref=e17]:
        - listitem [ref=e18]:
          - link "How It Works" [ref=e19] [cursor=pointer]:
            - /url: /en#route
        - listitem [ref=e21]:
          - link "Guide" [ref=e22] [cursor=pointer]:
            - /url: /en/guide
        - listitem [ref=e24]:
          - link "Track order" [ref=e25] [cursor=pointer]:
            - /url: /en/track
        - listitem [ref=e27]:
          - link "FAQ" [ref=e28] [cursor=pointer]:
            - /url: /en#faq
      - generic [ref=e30]:
        - generic [ref=e31]:
          - link "English" [ref=e32] [cursor=pointer]:
            - /url: /en/privacy
            - generic [ref=e34]: EN
          - link "Русский" [ref=e35] [cursor=pointer]:
            - /url: /ru/privacy
            - generic [ref=e36]: RU
          - link "中文" [ref=e37] [cursor=pointer]:
            - /url: /zh/privacy
            - generic [ref=e38]: 中
          - link "日本語" [ref=e39] [cursor=pointer]:
            - /url: /ja/privacy
            - generic [ref=e40]: 日
        - link "Try Calculator" [ref=e42] [cursor=pointer]:
          - /url: /en#calculator
  - main [ref=e45]:
    - generic [ref=e47]:
      - generic [ref=e48]:
        - heading "Privacy Policy" [level=1] [ref=e49]:
          - generic [ref=e50]: Privacy
          - generic [ref=e52]: Policy
        - paragraph [ref=e54]: Template text, pending review by qualified legal counsel. Not final.
      - generic [ref=e56]:
        - navigation "Privacy Policy" [ref=e58]:
          - list [ref=e59]:
            - listitem [ref=e60]:
              - link "1. What we collect" [ref=e62] [cursor=pointer]:
                - /url: "#s0"
            - listitem [ref=e63]:
              - link "2. Why we collect it" [ref=e64] [cursor=pointer]:
                - /url: "#s1"
            - listitem [ref=e65]:
              - link "3. Sharing" [ref=e66] [cursor=pointer]:
                - /url: "#s2"
            - listitem [ref=e67]:
              - link "4. Retention" [ref=e68] [cursor=pointer]:
                - /url: "#s3"
            - listitem [ref=e69]:
              - link "5. Your rights" [ref=e70] [cursor=pointer]:
                - /url: "#s4"
            - listitem [ref=e71]:
              - link "6. Security" [ref=e72] [cursor=pointer]:
                - /url: "#s5"
        - generic [ref=e73]:
          - region "1. What we collect" [ref=e74]:
            - heading "1. What we collect" [level=2] [ref=e75]
            - paragraph [ref=e76]: Contact details, order details, payout details and, where required, identity verification information.
          - region "2. Why we collect it" [ref=e77]:
            - heading "2. Why we collect it" [level=2] [ref=e78]
            - paragraph [ref=e79]: To process orders, deliver payouts, prevent fraud and meet legal obligations.
          - region "3. Sharing" [ref=e80]:
            - heading "3. Sharing" [level=2] [ref=e81]
            - paragraph [ref=e82]: We share data only with service providers needed to run the service, such as couriers, and with authorities where the law requires.
          - region "4. Retention" [ref=e83]:
            - heading "4. Retention" [level=2] [ref=e84]
            - paragraph [ref=e85]: We keep records for the period required by applicable law and then delete or anonymise them.
          - region "5. Your rights" [ref=e86]:
            - heading "5. Your rights" [level=2] [ref=e87]
            - paragraph [ref=e88]: You can ask to access, correct or delete your data, subject to legal retention duties. Use the contact page.
          - region "6. Security" [ref=e89]:
            - heading "6. Security" [level=2] [ref=e90]
            - paragraph [ref=e91]: We use technical and organisational measures to protect your data. We never ask for wallet seed phrases or private keys.
  - contentinfo [ref=e92]:
    - generic [ref=e94]:
      - paragraph [ref=e95]: USDT to Rupiah for travelers in Indonesia.
      - navigation "Explore" [ref=e96]:
        - heading "Explore" [level=2] [ref=e97]
        - list [ref=e98]:
          - listitem [ref=e99]:
            - link "Guide" [ref=e100] [cursor=pointer]:
              - /url: /en/guide
          - listitem [ref=e101]:
            - link "Track order" [ref=e102] [cursor=pointer]:
              - /url: /en/track
      - navigation "Legal" [ref=e103]:
        - heading "Legal" [level=2] [ref=e104]
        - list [ref=e105]:
          - listitem [ref=e106]:
            - link "Terms of Service" [ref=e107] [cursor=pointer]:
              - /url: /en/terms
          - listitem [ref=e108]:
            - link "Privacy Policy" [ref=e109] [cursor=pointer]:
              - /url: /en/privacy
          - listitem [ref=e110]:
            - link "Risk Disclosure" [ref=e111] [cursor=pointer]:
              - /url: /en/risk-disclosure
    - generic [ref=e112]:
      - paragraph [ref=e113]: LocaX is in development and is not yet accepting orders. Crypto assets are volatile and carry risk. Nothing on this site is financial advice.
      - paragraph [ref=e114]: © 2026 LocaX. All rights reserved.
    - generic [aria-hidden] [ref=e115]:
      - generic [ref=e116]: L
      - generic [ref=e118]: o
      - generic [ref=e120]: c
      - generic [ref=e122]: a
      - generic [ref=e124]: X
  - button "Open Next.js Dev Tools" [ref=e131] [cursor=pointer]:
    - generic [ref=e134]:
      - text: Compiling
      - generic [ref=e135]:
        - generic [ref=e136]: .
        - generic [ref=e137]: .
        - generic [ref=e138]: .
```

# Test source

```ts
  1   | import { expect, test } from "@playwright/test";
  2   | 
  3   | const paths = ["", "/guide", "/track", "/terms", "/privacy", "/risk-disclosure"];
  4   | const locales = ["en", "ru", "zh", "ja"];
  5   | 
  6   | for (const locale of locales) {
  7   |   for (const p of paths) {
  8   |     test(`${locale}${p || "/"} loads, has one h1, no overflow, no console errors`, async ({ page }) => {
  9   |       const errors: string[] = [];
  10  |       page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  11  |       page.on("pageerror", (e) => errors.push(e.message));
  12  |       const res = await page.goto(`/${locale}${p}`);
  13  |       expect(res?.status()).toBe(200);
  14  |       await expect(page.locator("h1")).toHaveCount(1);
  15  |       await expect(page.locator("html")).toHaveAttribute("lang", locale);
  16  |       const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  17  |       expect(overflow, "horizontal overflow in px").toBeLessThanOrEqual(0);
> 18  |       expect(errors).toEqual([]);
      |                      ^ Error: expect(received).toEqual(expected) // deep equality
  19  |     });
  20  |   }
  21  | }
  22  | 
  23  | test("root redirects to /en and unknown locale is a 404", async ({ page }) => {
  24  |   await page.goto("/");
  25  |   await expect(page).toHaveURL(/\/en$/);
  26  |   const res = await page.goto("/xx/terms");
  27  |   expect(res?.status()).toBe(404);
  28  | });
  29  | 
  30  | test("the old pages land on the one page and keep a shared selection", async ({ page }) => {
  31  |   for (const old of ["/en/exchange", "/en/how-it-works", "/en/faq", "/en/contact", "/en/about", "/en/locations", "/en/locations/canggu"]) {
  32  |     await page.goto(old);
  33  |     await expect(page, old).toHaveURL(/\/en$/);
  34  |   }
  35  |   await page.goto("/id/exchange?usdt=100");
  36  |   await expect(page).toHaveURL(/\/en\?usdt=100$/);
  37  |   await expect(page.getByRole("region", { name: "Exchange calculator" }).getByLabel("You send")).toHaveValue("100");
  38  | });
  39  | 
  40  | test.describe("calculator (demo rate)", () => {
  41  |   test.beforeEach(async ({ page }) => {
  42  |     await page.goto("/en");
  43  |   });
  44  | 
  45  |   test("default 1,000 USDT matches the brief's illustrative example, line by line on the fee board", async ({ page }) => {
  46  |     const calc = page.getByRole("region", { name: "Exchange calculator" });
  47  |     await expect(calc.getByText("Rp16,137,000").first()).toBeVisible();
  48  |     const board = page.locator("#fees");
  49  |     for (const v of ["Rp16,500,000", "−Rp330,000", "−Rp33,000", "Rp16,137,000", "Rp50,000"]) await expect(board.getByText(v, { exact: true }).first()).toBeAttached();
  50  |   });
  51  | 
  52  |   test("is clearly marked as a demo and never shows a live badge", async ({ page }) => {
  53  |     await expect(page.getByText("Demo rate, not live").first()).toBeVisible();
  54  |     await expect(page.getByText(/^live rate$/i)).toHaveCount(0);
  55  |   });
  56  | 
  57  |   test("recalculates for another amount, on the calculator and the fee board", async ({ page }) => {
  58  |     const calc = page.getByRole("region", { name: "Exchange calculator" });
  59  |     await calc.getByLabel("You send").fill("100");
  60  |     // 100 x 16,500 = 1,650,000 ; fee 33,000 ; network 2 USDT = 33,000 ; payout 1,584,000
  61  |     await expect(calc.getByText("Rp1,584,000").first()).toBeVisible();
  62  |     await expect(page.locator("#fees")).toContainText("Rp1,650,000");
  63  |   });
  64  | 
  65  |   test("switching network changes the network fee", async ({ page }) => {
  66  |     const calc = page.getByRole("region", { name: "Exchange calculator" });
  67  |     await calc.getByLabel("Network", { exact: true }).selectOption({ label: "BNB Smart Chain (BEP-20)" });
  68  |     // 0.5 USDT x 16,500 = 8,250 ; payout 16,500,000 - 330,000 - 8,250
  69  |     await expect(calc.getByText("Rp16,161,750").first()).toBeVisible();
  70  |   });
  71  | 
  72  |   test("shows limit errors and ignores non-numeric input", async ({ page }) => {
  73  |     const calc = page.getByRole("region", { name: "Exchange calculator" });
  74  |     const input = calc.getByLabel("You send");
  75  |     await input.fill("5");
  76  |     await expect(calc.getByRole("alert")).toHaveText("The minimum is 20 USDT.");
  77  |     await input.fill("9999");
  78  |     await expect(calc.getByRole("alert")).toHaveText("The maximum is 5,000 USDT.");
  79  |     await input.fill("0");
  80  |     await expect(calc.getByRole("alert")).toHaveText("The minimum is 20 USDT.");
  81  |     await input.fill("12abc");
  82  |     await expect(input).toHaveValue("12abc");
  83  |     await expect(calc.getByRole("alert")).toHaveText("Enter a valid amount, numbers only.");
  84  |     await expect(calc.getByRole("button", { name: "See What Happens Next" })).toBeDisabled();
  85  |   });
  86  | 
  87  |   test("courier fee and the exits appear only for cash delivery", async ({ page }) => {
  88  |     const calc = page.getByRole("region", { name: "Exchange calculator" });
  89  |     await expect(page.locator("#fees")).toContainText("Courier fee");
  90  |     await expect(calc.getByRole("radiogroup", { name: "Delivery area" }).getByRole("radio")).toHaveCount(2);
  91  |     await calc.getByRole("radio", { name: "Bank transfer" }).click();
  92  |     await expect(page.locator("#fees")).not.toContainText("Courier fee");
  93  |     await expect(calc.getByRole("radiogroup", { name: "Delivery area" })).toHaveCount(0);
  94  |   });
  95  | 
  96  |   test("an exit board sets the delivery area for the whole page", async ({ page }) => {
  97  |     const calc = page.getByRole("region", { name: "Exchange calculator" });
  98  |     await calc.getByRole("radio", { name: "Bank transfer" }).click();
  99  |     await page.locator("#exit-denpasar").getByRole("button", { name: "Choose this area" }).click();
  100 |     await expect(calc.getByRole("radio", { name: /Denpasar/ })).toHaveAttribute("aria-checked", "true");
  101 |     await expect(page.locator("#fees")).toContainText("Rp60,000");
  102 |     await expect(page).toHaveURL(/area=denpasar/);
  103 |   });
  104 | });
  105 | 
  106 | test("payout digits roll to the new value and the fee split follows", async ({ page }) => {
  107 |   await page.goto("/en");
  108 |   const calc = page.getByRole("region", { name: "Exchange calculator" });
  109 |   await expect(calc.getByTestId("fee-bar")).toContainText("97.8%");
  110 |   await calc.getByLabel("You send").fill("100");
  111 |   await expect(calc.getByText("Rp1,584,000").first()).toBeVisible();
  112 |   await expect(calc.getByTestId("fee-bar")).toContainText("96.0%");
  113 |   // the drawn strips must show the same digits as the text
  114 |   await expect.poll(() => calc.locator(".roll-digit").evaluateAll((els) => els.map((e) => Math.round(-new DOMMatrix(getComputedStyle(e, "::before").transform).m42 / e.clientHeight)).join(""))).toBe("1584000");
  115 | });
  116 | 
  117 | test("one page: every section is addressable and only Kuta and Denpasar are served", async ({ page }) => {
  118 |   await page.goto("/en");
```