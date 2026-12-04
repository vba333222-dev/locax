# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: site.spec.ts >> en/ loads, has one h1, no overflow, no console errors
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
      - button "Open menu" [ref=e17]
  - main [ref=e19]:
    - generic [ref=e20]:
      - generic [ref=e22]:
        - generic [ref=e23]:
          - heading "Turn Your USDT Into Rupiah. Cash to Kuta & Denpasar." [level=1] [ref=e24]:
            - generic [ref=e25]:
              - generic [ref=e26]: Turn
              - generic [ref=e28]: Your
              - generic [ref=e30]: USDT
              - generic [ref=e32]: Into
              - generic [ref=e34]: Rupiah.
            - generic [ref=e36]:
              - generic [ref=e37]: Cash
              - generic [ref=e39]: to
              - generic [ref=e41]: Kuta
              - generic [ref=e43]: "&"
              - generic [ref=e45]: Denpasar.
          - paragraph [ref=e47]: Transparent USDT to Rupiah conversion for travelers, with cash delivered where you stay in selected Bali areas.
        - region "Exchange calculator" [ref=e49]:
          - generic [ref=e50]:
            - heading "Exchange calculator" [level=2] [ref=e51]
            - generic [ref=e52]: Demo rate, not live
          - generic [ref=e54]:
            - generic [ref=e55]:
              - generic [ref=e56]: You send
              - generic [ref=e57]:
                - textbox "You send" [ref=e58]: "1000"
                - generic [ref=e59]: USDT
              - paragraph [ref=e60]: Minimum 20 · Maximum 5,000 USDT
            - generic [ref=e61]:
              - paragraph [ref=e62]: You receive (estimated)
              - paragraph [ref=e63]:
                - generic [ref=e64]:
                  - generic [ref=e65]: Rp16,137,000
                  - generic [aria-hidden] [ref=e66]:
                    - generic [ref=e67]: R
                    - generic [ref=e68]: p
                    - generic [ref=e69]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e70]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e71]: ","
                    - generic [ref=e72]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e73]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e74]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e75]: ","
                    - generic [ref=e76]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e77]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e78]: 0 1 2 3 4 5 6 7 8 9
                - generic [ref=e79]: IDR
              - list [ref=e85]:
                - listitem [ref=e86]:
                  - generic [ref=e88]: Estimated payout
                  - generic [ref=e89]: 97.8%
                - listitem [ref=e90]:
                  - generic [ref=e92]: Service fee
                  - generic [ref=e93]: 2.0%
                - listitem [ref=e94]:
                  - generic [ref=e96]: Network fee
                  - generic [ref=e97]: 0.2%
            - generic [ref=e98]:
              - paragraph [ref=e99]: Orders are not open yet. This is a preview of your figures.
              - link "See What Happens Next" [ref=e100] [cursor=pointer]:
                - /url: "#route"
            - generic [ref=e101]:
              - generic [ref=e102]:
                - generic [ref=e103]:
                  - generic [ref=e104]: Network
                  - combobox "Network" [ref=e106] [cursor=pointer]:
                    - option "TRON (TRC-20)" [selected]
                    - option "BNB Smart Chain (BEP-20)"
                  - paragraph [ref=e107]: The blockchain you will send USDT on. Pick the same network your wallet uses.
                - link "New to USDT? Read the 5-minute guide" [ref=e108] [cursor=pointer]:
                  - /url: /en/guide
              - generic [ref=e109]:
                - paragraph [ref=e110]: Payout method
                - radiogroup "Payout method" [ref=e111]:
                  - radio "Cash delivery" [checked] [ref=e112]
                  - radio "Bank transfer" [ref=e114]
                  - radio "E-wallet" [ref=e115]
            - generic [ref=e116]:
              - paragraph [ref=e117]: Delivery area
              - radiogroup "Delivery area" [ref=e118]:
                - radio "Kuta Rp50,000" [checked] [ref=e119]:
                  - generic [ref=e124]:
                    - generic [ref=e125]: Kuta
                    - generic [ref=e126]: Rp50,000
                - radio "Denpasar Rp60,000" [ref=e127]:
                  - generic [ref=e131]:
                    - generic [ref=e132]: Denpasar
                    - generic [ref=e133]: Rp60,000
      - generic [ref=e135]:
        - generic [ref=e136]:
          - paragraph [aria-hidden] [ref=e137]: "01"
          - heading "Every fee on screen before you agree" [level=2] [ref=e138]:
            - generic [ref=e139]: Every
            - generic [ref=e141]: fee
            - generic [ref=e143]: "on"
            - generic [ref=e145]: screen
            - generic [ref=e147]: before
            - generic [ref=e149]: you
            - generic [ref=e151]: agree
          - paragraph [ref=e153]: Cash delivery adds a courier fee that depends on the area.
          - generic [ref=e154]:
            - generic [ref=e155]: Demo rate, not live
            - paragraph [ref=e157]: The service fee is deducted from your converted amount. Availability of each payout method can vary.
            - paragraph [ref=e158]: This rate is a placeholder for preview only. Live market rates are connected in a later release.
        - generic [ref=e159]:
          - heading "Breakdown" [level=3] [ref=e160]
          - generic [ref=e161]:
            - generic [ref=e162]:
              - term [ref=e163]:
                - text: USDT/IDR rate
                - generic [ref=e164]: 1 USDT
              - definition [ref=e165]: Rp16,500
            - generic [ref=e166]:
              - term [ref=e167]:
                - text: Converted amount
                - generic [ref=e168]: 1,000 USDT × Rp16,500
              - definition [ref=e169]: Rp16,500,000
            - generic [ref=e170]:
              - term [ref=e171]: Service fee (2%)
              - definition [ref=e172]: −Rp330,000
            - generic [ref=e173]:
              - term [ref=e174]:
                - text: Network fee (TRC-20)
                - generic [ref=e175]: 2 USDT
              - definition [ref=e176]: −Rp33,000
            - generic [ref=e178]:
              - term [ref=e179]: Estimated payout
              - definition [ref=e180]: Rp16,137,000
            - generic [ref=e181]:
              - term [ref=e182]:
                - text: Courier fee (Kuta)
                - generic [ref=e183]: Charged separately from your payout.
              - definition [ref=e184]: Rp50,000
      - generic [ref=e186]:
        - generic [ref=e187]:
          - paragraph [aria-hidden] [ref=e188]: "02"
          - generic [ref=e189]:
            - heading "How it works" [level=2] [ref=e190]:
              - generic [ref=e191]: How
              - generic [ref=e193]: it
              - generic [ref=e195]: works
            - paragraph [ref=e197]: Four steps from USDT in your wallet to Rupiah in your hand.
        - list [ref=e199]:
          - listitem [ref=e200]:
            - generic [aria-hidden] [ref=e201]: "01"
            - heading "Enter your USDT amount" [level=3] [ref=e202]
            - paragraph [ref=e203]: Tell us how much you want to exchange and choose how you want to be paid.
          - listitem [ref=e204]:
            - generic [aria-hidden] [ref=e205]: "02"
            - heading "Review the rate and fees" [level=3] [ref=e206]
            - paragraph [ref=e207]: You see the rate, service fee, network fee and any courier fee as separate lines before you commit.
          - listitem [ref=e208]:
            - generic [aria-hidden] [ref=e209]: "03"
            - heading "Send USDT on the selected network" [level=3] [ref=e210]
            - paragraph [ref=e211]: Use the wallet address and network shown for your order. The network must match exactly.
          - listitem [ref=e212]:
            - generic [aria-hidden] [ref=e213]: "04"
            - heading "Receive Rupiah" [level=3] [ref=e214]
            - paragraph [ref=e215]: Once your deposit is verified, we pay out by cash delivery, bank transfer or e-wallet.
      - generic [ref=e217]:
        - paragraph [aria-hidden] [ref=e218]: "03"
        - generic [ref=e219]:
          - heading "Cash delivery areas in Bali" [level=2] [ref=e220]:
            - generic [ref=e221]: Cash
            - generic [ref=e223]: delivery
            - generic [ref=e225]: areas
            - generic [ref=e227]: in
            - generic [ref=e229]: Bali
          - paragraph [ref=e231]: Planned areas. Orders are not open yet.
        - generic [ref=e233]:
          - article [ref=e235]:
            - heading "Kuta" [level=3] [ref=e237]
            - paragraph [ref=e245]: Busy beachfront close to the airport, with plenty of shops and nightlife.
            - generic [ref=e246]:
              - generic [ref=e247]:
                - term [ref=e248]: Estimated courier fee
                - definition [ref=e249]: Rp50,000
              - generic [ref=e250]:
                - term [ref=e251]: Estimated time
                - definition [ref=e252]: 2 to 4 hours
            - generic [ref=e253]:
              - generic [ref=e254]: Planned area
              - button "Choose this area" [pressed] [ref=e256]
          - article [ref=e258]:
            - heading "Denpasar" [level=3] [ref=e260]
            - paragraph [ref=e268]: Bali's capital, with local markets and everyday city life.
            - generic [ref=e269]:
              - generic [ref=e270]:
                - term [ref=e271]: Estimated courier fee
                - definition [ref=e272]: Rp60,000
              - generic [ref=e273]:
                - term [ref=e274]: Estimated time
                - definition [ref=e275]: 2 to 4 hours
            - generic [ref=e276]:
              - generic [ref=e277]: Planned area
              - button "Choose this area" [ref=e279]
        - paragraph [ref=e280]: Illustrative values. Fees, times and availability are set by the operator and can change without notice. Delivery times are estimates, not guarantees.
      - generic [ref=e282]:
        - generic [ref=e283]:
          - paragraph [aria-hidden] [ref=e284]: "04"
          - heading "Frequently asked questions" [level=2] [ref=e285]:
            - generic [ref=e286]: Frequently
            - generic [ref=e288]: asked
            - generic [ref=e290]: questions
          - paragraph [ref=e292]: Short answers to the questions travelers ask most.
          - link "New to USDT? Read the 5-minute guide" [ref=e293] [cursor=pointer]:
            - /url: /en/guide
        - generic [ref=e294]:
          - group [ref=e295]:
            - generic "What is USDT?" [ref=e296] [cursor=pointer]
          - group [ref=e299]:
            - generic "Which blockchain networks are supported?" [ref=e300] [cursor=pointer]
          - group [ref=e303]:
            - generic "What happens if I send USDT using the wrong network?" [ref=e304] [cursor=pointer]
          - group [ref=e307]:
            - generic "What is the gas fee?" [ref=e308] [cursor=pointer]
          - group [ref=e311]:
            - generic "Can I exchange without an Indonesian bank account?" [ref=e312] [cursor=pointer]
          - group [ref=e315]:
            - generic "How long does an exchange take?" [ref=e316] [cursor=pointer]
      - generic [ref=e320]:
        - heading "Ready to see your numbers?" [level=2] [ref=e321]:
          - generic [ref=e322]: Ready
          - generic [ref=e324]: to
          - generic [ref=e326]: see
          - generic [ref=e328]: your
          - generic [ref=e330]: numbers?
        - paragraph [ref=e332]: Use the calculator to preview your exchange with every fee shown.
        - generic [ref=e333]:
          - link "Try Calculator" [ref=e335] [cursor=pointer]:
            - /url: "#calculator"
          - link "New to USDT? Read the guide" [ref=e336] [cursor=pointer]:
            - /url: /en/guide
  - contentinfo [ref=e337]:
    - generic [ref=e339]:
      - paragraph [ref=e340]: USDT to Rupiah for travelers in Indonesia.
      - navigation "Explore" [ref=e341]:
        - heading "Explore" [level=2] [ref=e342]
        - list [ref=e343]:
          - listitem [ref=e344]:
            - link "Guide" [ref=e345] [cursor=pointer]:
              - /url: /en/guide
          - listitem [ref=e346]:
            - link "Track order" [ref=e347] [cursor=pointer]:
              - /url: /en/track
      - navigation "Legal" [ref=e348]:
        - heading "Legal" [level=2] [ref=e349]
        - list [ref=e350]:
          - listitem [ref=e351]:
            - link "Terms of Service" [ref=e352] [cursor=pointer]:
              - /url: /en/terms
          - listitem [ref=e353]:
            - link "Privacy Policy" [ref=e354] [cursor=pointer]:
              - /url: /en/privacy
          - listitem [ref=e355]:
            - link "Risk Disclosure" [ref=e356] [cursor=pointer]:
              - /url: /en/risk-disclosure
    - generic [ref=e357]:
      - paragraph [ref=e358]: LocaX is in development and is not yet accepting orders. Crypto assets are volatile and carry risk. Nothing on this site is financial advice.
      - paragraph [ref=e359]: © 2026 LocaX. All rights reserved.
    - generic [aria-hidden] [ref=e360]:
      - generic [ref=e361]: L
      - generic [ref=e363]: o
      - generic [ref=e365]: c
      - generic [ref=e367]: a
      - generic [ref=e369]: X
  - button "Open Next.js Dev Tools" [ref=e376] [cursor=pointer]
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