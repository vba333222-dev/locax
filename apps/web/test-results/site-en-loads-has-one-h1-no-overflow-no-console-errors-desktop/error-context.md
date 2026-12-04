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
            - /url: /en
            - generic [ref=e34]: EN
          - link "Русский" [ref=e35] [cursor=pointer]:
            - /url: /ru
            - generic [ref=e36]: RU
          - link "中文" [ref=e37] [cursor=pointer]:
            - /url: /zh
            - generic [ref=e38]: 中
          - link "日本語" [ref=e39] [cursor=pointer]:
            - /url: /ja
            - generic [ref=e40]: 日
        - link "Try Calculator" [ref=e42] [cursor=pointer]:
          - /url: /en#calculator
  - main [ref=e45]:
    - generic [ref=e46]:
      - generic [ref=e48]:
        - generic [ref=e49]:
          - heading "Turn Your USDT Into Rupiah. Cash to Kuta & Denpasar." [level=1] [ref=e50]:
            - generic [ref=e51]:
              - generic [ref=e52]: Turn
              - generic [ref=e54]: Your
              - generic [ref=e56]: USDT
              - generic [ref=e58]: Into
              - generic [ref=e60]: Rupiah.
            - generic [ref=e62]:
              - generic [ref=e63]: Cash
              - generic [ref=e65]: to
              - generic [ref=e67]: Kuta
              - generic [ref=e69]: "&"
              - generic [ref=e71]: Denpasar.
          - paragraph [ref=e73]: Transparent USDT to Rupiah conversion for travelers, with cash delivered where you stay in selected Bali areas.
        - region "Exchange calculator" [ref=e75]:
          - generic [ref=e76]:
            - heading "Exchange calculator" [level=2] [ref=e77]
            - generic [ref=e78]: Demo rate, not live
          - generic [ref=e80]:
            - generic [ref=e81]:
              - generic [ref=e82]: You send
              - generic [ref=e83]:
                - textbox "You send" [ref=e84]: "1000"
                - generic [ref=e85]: USDT
              - paragraph [ref=e86]: Minimum 20 · Maximum 5,000 USDT
            - generic [ref=e87]:
              - paragraph [ref=e88]: You receive (estimated)
              - paragraph [ref=e89]:
                - generic [ref=e90]:
                  - generic [ref=e91]: Rp16,137,000
                  - generic [aria-hidden] [ref=e92]:
                    - generic [ref=e93]: R
                    - generic [ref=e94]: p
                    - generic [ref=e95]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e96]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e97]: ","
                    - generic [ref=e98]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e99]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e100]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e101]: ","
                    - generic [ref=e102]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e103]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e104]: 0 1 2 3 4 5 6 7 8 9
                - generic [ref=e105]: IDR
              - list [ref=e111]:
                - listitem [ref=e112]:
                  - generic [ref=e114]: Estimated payout
                  - generic [ref=e115]: 97.8%
                - listitem [ref=e116]:
                  - generic [ref=e118]: Service fee
                  - generic [ref=e119]: 2.0%
                - listitem [ref=e120]:
                  - generic [ref=e122]: Network fee
                  - generic [ref=e123]: 0.2%
            - generic [ref=e124]:
              - generic [ref=e125]:
                - generic [ref=e126]:
                  - generic [ref=e127]: Network
                  - combobox "Network" [ref=e129] [cursor=pointer]:
                    - option "TRON (TRC-20)" [selected]
                    - option "BNB Smart Chain (BEP-20)"
                  - paragraph [ref=e130]: The blockchain you will send USDT on. Pick the same network your wallet uses.
                - link "New to USDT? Read the 5-minute guide" [ref=e131] [cursor=pointer]:
                  - /url: /en/guide
              - generic [ref=e132]:
                - paragraph [ref=e133]: Payout method
                - radiogroup "Payout method" [ref=e134]:
                  - radio "Cash delivery" [checked] [ref=e135]
                  - radio "Bank transfer" [ref=e137]
                  - radio "E-wallet" [ref=e138]
            - generic [ref=e139]:
              - paragraph [ref=e140]: Delivery area
              - radiogroup "Delivery area" [ref=e141]:
                - radio "Kuta Rp50,000" [checked] [ref=e142]:
                  - generic [ref=e147]:
                    - generic [ref=e148]: Kuta
                    - generic [ref=e149]: Rp50,000
                - radio "Denpasar Rp60,000" [ref=e150]:
                  - generic [ref=e154]:
                    - generic [ref=e155]: Denpasar
                    - generic [ref=e156]: Rp60,000
            - generic [ref=e157]:
              - paragraph [ref=e158]: Orders are not open yet. This is a preview of your figures.
              - link "See What Happens Next" [ref=e159] [cursor=pointer]:
                - /url: "#route"
      - generic [ref=e162]:
        - generic [ref=e163]:
          - paragraph [aria-hidden] [ref=e164]: "01"
          - heading "Every fee on screen before you agree" [level=2] [ref=e165]:
            - generic [ref=e166]: Every
            - generic [ref=e168]: fee
            - generic [ref=e170]: "on"
            - generic [ref=e172]: screen
            - generic [ref=e174]: before
            - generic [ref=e176]: you
            - generic [ref=e178]: agree
          - paragraph [ref=e180]: Cash delivery adds a courier fee that depends on the area.
          - generic [ref=e181]:
            - generic [ref=e182]: Demo rate, not live
            - paragraph [ref=e184]: The service fee is deducted from your converted amount. Availability of each payout method can vary.
            - paragraph [ref=e185]: This rate is a placeholder for preview only. Live market rates are connected in a later release.
        - generic [ref=e186]:
          - heading "Breakdown" [level=3] [ref=e187]
          - generic [ref=e189]:
            - generic [ref=e190]:
              - term [ref=e191]:
                - text: USDT/IDR rate
                - generic [ref=e192]: 1 USDT
              - definition [ref=e193]: Rp16,500
            - generic [ref=e194]:
              - term [ref=e195]:
                - text: Converted amount
                - generic [ref=e196]: 1,000 USDT × Rp16,500
              - definition [ref=e197]: Rp16,500,000
            - generic [ref=e198]:
              - term [ref=e199]: Service fee (2%)
              - definition [ref=e200]: −Rp330,000
            - generic [ref=e201]:
              - term [ref=e202]:
                - text: Network fee (TRC-20)
                - generic [ref=e203]: 2 USDT
              - definition [ref=e204]: −Rp33,000
            - generic [ref=e206]:
              - term [ref=e207]: Estimated payout
              - definition [ref=e208]: Rp16,137,000
            - generic [ref=e209]:
              - term [ref=e210]:
                - text: Courier fee (Kuta)
                - generic [ref=e211]: Charged separately from your payout.
              - definition [ref=e212]: Rp50,000
      - generic [ref=e214]:
        - generic [ref=e215]:
          - paragraph [aria-hidden] [ref=e216]: "02"
          - generic [ref=e217]:
            - heading "How it works" [level=2] [ref=e218]:
              - generic [ref=e219]: How
              - generic [ref=e221]: it
              - generic [ref=e223]: works
            - paragraph [ref=e225]: Four steps from USDT in your wallet to Rupiah in your hand.
        - list [ref=e230]:
          - listitem [ref=e231]:
            - generic [aria-hidden] [ref=e232]: "01"
            - heading "Enter your USDT amount" [level=3] [ref=e233]
            - paragraph [ref=e234]: Tell us how much you want to exchange and choose how you want to be paid.
          - listitem [ref=e235]:
            - generic [aria-hidden] [ref=e236]: "02"
            - heading "Review the rate and fees" [level=3] [ref=e237]
            - paragraph [ref=e238]: You see the rate, service fee, network fee and any courier fee as separate lines before you commit.
          - listitem [ref=e239]:
            - generic [aria-hidden] [ref=e240]: "03"
            - heading "Send USDT on the selected network" [level=3] [ref=e241]
            - paragraph [ref=e242]: Use the wallet address and network shown for your order. The network must match exactly.
          - listitem [ref=e243]:
            - generic [aria-hidden] [ref=e244]: "04"
            - heading "Receive Rupiah" [level=3] [ref=e245]
            - paragraph [ref=e246]: Once your deposit is verified, we pay out by cash delivery, bank transfer or e-wallet.
      - generic [ref=e248]:
        - paragraph [aria-hidden] [ref=e249]: "03"
        - generic [ref=e250]:
          - heading "Cash delivery areas in Bali" [level=2] [ref=e251]:
            - generic [ref=e252]: Cash
            - generic [ref=e254]: delivery
            - generic [ref=e256]: areas
            - generic [ref=e258]: in
            - generic [ref=e260]: Bali
          - paragraph [ref=e262]: Planned areas. Orders are not open yet.
        - generic [ref=e264]:
          - article [ref=e266]:
            - heading "Kuta" [level=3] [ref=e268]
            - paragraph [ref=e276]: Busy beachfront close to the airport, with plenty of shops and nightlife.
            - generic [ref=e277]:
              - generic [ref=e278]:
                - term [ref=e279]: Estimated courier fee
                - definition [ref=e280]: Rp50,000
              - generic [ref=e281]:
                - term [ref=e282]: Estimated time
                - definition [ref=e283]: 2 to 4 hours
            - generic [ref=e284]:
              - generic [ref=e285]: Planned area
              - button "Choose this area" [pressed] [ref=e287]
          - article [ref=e289]:
            - heading "Denpasar" [level=3] [ref=e291]
            - paragraph [ref=e299]: Bali's capital, with local markets and everyday city life.
            - generic [ref=e300]:
              - generic [ref=e301]:
                - term [ref=e302]: Estimated courier fee
                - definition [ref=e303]: Rp60,000
              - generic [ref=e304]:
                - term [ref=e305]: Estimated time
                - definition [ref=e306]: 2 to 4 hours
            - generic [ref=e307]:
              - generic [ref=e308]: Planned area
              - button "Choose this area" [ref=e310]
        - paragraph [ref=e311]: Illustrative values. Fees, times and availability are set by the operator and can change without notice. Delivery times are estimates, not guarantees.
      - generic [ref=e313]:
        - generic [ref=e314]:
          - paragraph [aria-hidden] [ref=e315]: "04"
          - heading "Frequently asked questions" [level=2] [ref=e316]:
            - generic [ref=e317]: Frequently
            - generic [ref=e319]: asked
            - generic [ref=e321]: questions
          - paragraph [ref=e323]: Short answers to the questions travelers ask most.
          - link "New to USDT? Read the 5-minute guide" [ref=e324] [cursor=pointer]:
            - /url: /en/guide
        - generic [ref=e325]:
          - group [ref=e326]:
            - generic "What is USDT?" [ref=e327] [cursor=pointer]
          - group [ref=e330]:
            - generic "Which blockchain networks are supported?" [ref=e331] [cursor=pointer]
          - group [ref=e334]:
            - generic "What happens if I send USDT using the wrong network?" [ref=e335] [cursor=pointer]
          - group [ref=e338]:
            - generic "What is the gas fee?" [ref=e339] [cursor=pointer]
          - group [ref=e342]:
            - generic "Can I exchange without an Indonesian bank account?" [ref=e343] [cursor=pointer]
          - group [ref=e346]:
            - generic "How long does an exchange take?" [ref=e347] [cursor=pointer]
      - generic [ref=e351]:
        - heading "Ready to see your numbers?" [level=2] [ref=e352]:
          - generic [ref=e353]: Ready
          - generic [ref=e355]: to
          - generic [ref=e357]: see
          - generic [ref=e359]: your
          - generic [ref=e361]: numbers?
        - paragraph [ref=e363]: Use the calculator to preview your exchange with every fee shown.
        - generic [ref=e364]:
          - link "Try Calculator" [ref=e366] [cursor=pointer]:
            - /url: "#calculator"
          - link "New to USDT? Read the guide" [ref=e367] [cursor=pointer]:
            - /url: /en/guide
  - contentinfo [ref=e368]:
    - generic [ref=e370]:
      - paragraph [ref=e371]: USDT to Rupiah for travelers in Indonesia.
      - navigation "Explore" [ref=e372]:
        - heading "Explore" [level=2] [ref=e373]
        - list [ref=e374]:
          - listitem [ref=e375]:
            - link "Guide" [ref=e376] [cursor=pointer]:
              - /url: /en/guide
          - listitem [ref=e377]:
            - link "Track order" [ref=e378] [cursor=pointer]:
              - /url: /en/track
      - navigation "Legal" [ref=e379]:
        - heading "Legal" [level=2] [ref=e380]
        - list [ref=e381]:
          - listitem [ref=e382]:
            - link "Terms of Service" [ref=e383] [cursor=pointer]:
              - /url: /en/terms
          - listitem [ref=e384]:
            - link "Privacy Policy" [ref=e385] [cursor=pointer]:
              - /url: /en/privacy
          - listitem [ref=e386]:
            - link "Risk Disclosure" [ref=e387] [cursor=pointer]:
              - /url: /en/risk-disclosure
    - generic [ref=e388]:
      - paragraph [ref=e389]: LocaX is in development and is not yet accepting orders. Crypto assets are volatile and carry risk. Nothing on this site is financial advice.
      - paragraph [ref=e390]: © 2026 LocaX. All rights reserved.
    - generic [aria-hidden] [ref=e391]:
      - generic [ref=e392]: L
      - generic [ref=e394]: o
      - generic [ref=e396]: c
      - generic [ref=e398]: a
      - generic [ref=e400]: X
  - button "Open Next.js Dev Tools" [ref=e407] [cursor=pointer]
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