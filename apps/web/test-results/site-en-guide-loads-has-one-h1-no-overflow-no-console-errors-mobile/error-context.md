# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: site.spec.ts >> en/guide loads, has one h1, no overflow, no console errors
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
        - paragraph [ref=e23]: 5 minute read
        - heading "Your first exchange, step by step" [level=1] [ref=e24]:
          - generic [ref=e25]: Your
          - generic [ref=e27]: first
          - generic [ref=e29]: exchange,
          - generic [ref=e31]: step
          - generic [ref=e33]: by
          - generic [ref=e35]: step
        - paragraph [ref=e37]: Never sent USDT before? This takes five minutes and covers the two mistakes that can't be undone.
      - generic [ref=e39]:
        - link "01 / 06 What you need 1" [ref=e40] [cursor=pointer]:
          - /url: "#need"
          - generic [ref=e41]: 01 / 06
          - generic [ref=e42]: What you need
          - progressbar "Reading progress"
        - generic [ref=e43]:
          - region "What you need" [ref=e44]:
            - paragraph [aria-hidden] [ref=e45]: "01"
            - heading "What you need" [level=2] [ref=e46]:
              - generic [ref=e47]: What
              - generic [ref=e49]: you
              - generic [ref=e51]: need
            - list [ref=e54]:
              - listitem [ref=e55]:
                - heading "A wallet with USDT" [level=3] [ref=e60]
                - paragraph [ref=e61]: Any wallet or exchange app that can send USDT, such as Trust Wallet, Binance or OKX.
              - listitem [ref=e62]:
                - heading "About ten minutes" [level=3] [ref=e67]
                - paragraph [ref=e68]: Checking the quote, sending, and a few minutes for the network to confirm.
              - listitem [ref=e69]:
                - heading "Where you're staying" [level=3] [ref=e74]
                - paragraph [ref=e75]: For cash, an address in Kuta or Denpasar. For a bank or e-wallet, the account details.
          - region "USDT travels on a network" [ref=e76]:
            - paragraph [aria-hidden] [ref=e77]: "02"
            - heading "USDT travels on a network" [level=2] [ref=e78]:
              - generic [ref=e79]: USDT
              - generic [ref=e81]: travels
              - generic [ref=e83]: "on"
              - generic [ref=e85]: a
              - generic [ref=e87]: network
            - generic [ref=e89]:
              - paragraph [ref=e90]: "The same USDT can move on different networks, like the same parcel on different roads. Your wallet and the LocaX address must be on the same road. Try it:"
              - generic [ref=e91]:
                - generic [ref=e92]:
                  - generic [ref=e93]:
                    - paragraph [ref=e94]: Your wallet sends on
                    - radiogroup "Your wallet sends on" [ref=e95]:
                      - radio "TRON (TRC-20)" [checked] [ref=e96]:
                        - text: TRON
                        - generic [ref=e98]: (TRC-20)
                      - radio "BNB Smart Chain (BEP-20)" [ref=e99]:
                        - text: BNB Smart Chain
                        - generic [ref=e100]: (BEP-20)
                      - radio "Ethereum (ERC-20)" [ref=e101]:
                        - text: Ethereum
                        - generic [ref=e102]: (ERC-20)
                  - generic [ref=e103]:
                    - paragraph [ref=e104]: The LocaX address is on
                    - radiogroup "The LocaX address is on" [ref=e105]:
                      - radio "TRON (TRC-20)" [checked] [ref=e106]:
                        - text: TRON
                        - generic [ref=e108]: (TRC-20)
                      - radio "BNB Smart Chain (BEP-20)" [ref=e109]:
                        - text: BNB Smart Chain
                        - generic [ref=e110]: (BEP-20)
                - generic [aria-hidden] [ref=e111]:
                  - generic [ref=e112]: W
                  - generic [ref=e114]: LX
                - status [ref=e115]:
                  - generic [ref=e119]: Same network. Your USDT arrives.
                - paragraph [ref=e120]: Your order page shows the network next to the address. Pick exactly that one in your wallet.
          - region "Check the address, every time" [ref=e121]:
            - paragraph [aria-hidden] [ref=e122]: "03"
            - heading "Check the address, every time" [level=2] [ref=e123]:
              - generic [ref=e124]: Check
              - generic [ref=e126]: the
              - generic [ref=e128]: address,
              - generic [ref=e130]: every
              - generic [ref=e132]: time
            - generic [ref=e134]:
              - paragraph [ref=e135]: Some malware swaps an address you copy for a lookalike. Compare the start, the middle and the end before you press send.
              - generic [ref=e136]:
                - generic [ref=e137]:
                  - generic [ref=e138]:
                    - paragraph [ref=e139]:
                      - generic [ref=e140]: Address on your order page
                      - generic [ref=e141]: Example, do not send
                    - paragraph [aria-hidden] [ref=e142]: TQ7nExampLeLocaXAddrDoNotSendXy4Ws
                  - generic [ref=e143]:
                    - paragraph [ref=e144]:
                      - generic [ref=e145]: Address you pasted
                      - generic [ref=e146]: Example, do not send
                    - paragraph [aria-hidden] [ref=e147]: TQ7nExampLeLocaXAbdrDoNotSendXy4Ws
                - button "Compare" [ref=e148]
                - status [ref=e149]
          - region "Send the amount shown" [ref=e150]:
            - paragraph [aria-hidden] [ref=e151]: "04"
            - heading "Send the amount shown" [level=2] [ref=e152]:
              - generic [ref=e153]: Send
              - generic [ref=e155]: the
              - generic [ref=e157]: amount
              - generic [ref=e159]: shown
            - generic [ref=e166]:
              - paragraph [ref=e167]: Send exactly the USDT your order asks for, before the timer runs out.
              - paragraph [ref=e168]: Your quote holds for a limited time. If it runs out, create a new order instead of sending.
              - paragraph [ref=e169]: Your wallet adds its own network fee on top. That fee is paid by you, to the network.
          - region "What happens next" [ref=e170]:
            - paragraph [aria-hidden] [ref=e171]: "05"
            - heading "What happens next" [level=2] [ref=e172]:
              - generic [ref=e173]: What
              - generic [ref=e175]: happens
              - generic [ref=e177]: next
            - generic [ref=e179]:
              - paragraph [ref=e180]: "A person checks every deposit by hand, then pays out. There are no emails or messages: your order page updates itself."
              - list [ref=e181]:
                - listitem [ref=e183]:
                  - generic [aria-hidden] [ref=e184]: "1"
                  - paragraph [ref=e185]: We see your deposit
                - listitem [ref=e186]:
                  - generic [aria-hidden] [ref=e187]: "2"
                  - paragraph [ref=e188]: We check it and your details
                - listitem [ref=e189]:
                  - generic [aria-hidden] [ref=e190]: "3"
                  - paragraph [ref=e191]: Your Rupiah is paid out
              - link "Track an order →" [ref=e192] [cursor=pointer]:
                - /url: /en/track
          - region "Stay safe" [ref=e193]:
            - paragraph [aria-hidden] [ref=e194]: "06"
            - heading "Stay safe" [level=2] [ref=e195]:
              - generic [ref=e196]: Stay
              - generic [ref=e198]: safe
            - list [ref=e201]:
              - listitem [ref=e202]:
                - heading "We never message you first" [level=3] [ref=e208]
                - paragraph [ref=e209]: Nobody from LocaX will contact you with a new address or a better deal.
              - listitem [ref=e210]:
                - heading "Never share your recovery phrase" [level=3] [ref=e215]
                - paragraph [ref=e216]: No one needs it to send you Rupiah. Anyone who asks is trying to take your money.
              - listitem [ref=e217]:
                - heading "Only your own order page" [level=3] [ref=e222]
                - paragraph [ref=e223]: Send only to the address shown on the order you created, on this website.
      - generic [ref=e225]:
        - heading "Ready? See what you'll receive" [level=2] [ref=e226]:
          - generic [ref=e227]: Ready?
          - generic [ref=e229]: See
          - generic [ref=e231]: what
          - generic [ref=e233]: you'll
          - generic [ref=e235]: receive
        - paragraph [ref=e237]: The calculator shows every fee before you commit to anything.
        - generic [ref=e238]:
          - link "Try Calculator" [ref=e240] [cursor=pointer]:
            - /url: /en#calculator
          - link "Track order" [ref=e241] [cursor=pointer]:
            - /url: /en/track
  - contentinfo [ref=e242]:
    - generic [ref=e244]:
      - paragraph [ref=e245]: USDT to Rupiah for travelers in Indonesia.
      - navigation "Explore" [ref=e246]:
        - heading "Explore" [level=2] [ref=e247]
        - list [ref=e248]:
          - listitem [ref=e249]:
            - link "Guide" [ref=e250] [cursor=pointer]:
              - /url: /en/guide
          - listitem [ref=e251]:
            - link "Track order" [ref=e252] [cursor=pointer]:
              - /url: /en/track
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms of Service" [ref=e257] [cursor=pointer]:
              - /url: /en/terms
          - listitem [ref=e258]:
            - link "Privacy Policy" [ref=e259] [cursor=pointer]:
              - /url: /en/privacy
          - listitem [ref=e260]:
            - link "Risk Disclosure" [ref=e261] [cursor=pointer]:
              - /url: /en/risk-disclosure
    - generic [ref=e262]:
      - paragraph [ref=e263]: LocaX is in development and is not yet accepting orders. Crypto assets are volatile and carry risk. Nothing on this site is financial advice.
      - paragraph [ref=e264]: © 2026 LocaX. All rights reserved.
    - generic [aria-hidden] [ref=e265]:
      - generic [ref=e266]: L
      - generic [ref=e268]: o
      - generic [ref=e270]: c
      - generic [ref=e272]: a
      - generic [ref=e274]: X
  - button "Open Next.js Dev Tools" [ref=e281] [cursor=pointer]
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