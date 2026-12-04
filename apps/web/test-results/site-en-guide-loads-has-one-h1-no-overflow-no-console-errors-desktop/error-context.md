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
      - list [ref=e17]:
        - listitem [ref=e18]:
          - link "How It Works" [ref=e19] [cursor=pointer]:
            - /url: /en#route
        - listitem [ref=e21]:
          - link "Locations" [ref=e22] [cursor=pointer]:
            - /url: /en#exits
        - listitem [ref=e24]:
          - link "FAQ" [ref=e25] [cursor=pointer]:
            - /url: /en#faq
      - generic [ref=e27]:
        - generic [ref=e28]:
          - link "English" [ref=e29] [cursor=pointer]:
            - /url: /en/guide
            - generic [ref=e31]: EN
          - link "Русский" [ref=e32] [cursor=pointer]:
            - /url: /ru/guide
            - generic [ref=e33]: RU
          - link "中文" [ref=e34] [cursor=pointer]:
            - /url: /zh/guide
            - generic [ref=e35]: 中
          - link "日本語" [ref=e36] [cursor=pointer]:
            - /url: /ja/guide
            - generic [ref=e37]: 日
        - link "Try Calculator" [ref=e39] [cursor=pointer]:
          - /url: /en#calculator
  - main [ref=e42]:
    - generic [ref=e43]:
      - generic [ref=e45]:
        - paragraph [ref=e46]: 5 minute read
        - heading "Your first exchange , step by step" [level=1] [ref=e47]:
          - generic [ref=e48]: Your
          - generic [ref=e50]: first
          - generic [ref=e52]: exchange
          - generic [ref=e54]: ","
          - generic [ref=e56]: step
          - generic [ref=e58]: by
          - generic [ref=e60]: step
        - paragraph [ref=e62]: Never sent USDT before? This takes five minutes and covers the two mistakes that can't be undone.
      - generic [ref=e64]:
        - navigation "Contents" [ref=e65]:
          - paragraph [ref=e66]: Contents
          - list [ref=e69]:
            - listitem [ref=e70]:
              - link "01 What you need" [ref=e71] [cursor=pointer]:
                - /url: "#need"
                - generic [ref=e73]: "01"
                - generic [ref=e74]: What you need
            - listitem [ref=e75]:
              - link "02 USDT travels on a network" [ref=e76] [cursor=pointer]:
                - /url: "#networks"
                - generic [ref=e77]: "02"
                - generic [ref=e78]: USDT travels on a network
            - listitem [ref=e79]:
              - link "03 Check the address, every time" [ref=e80] [cursor=pointer]:
                - /url: "#address"
                - generic [ref=e81]: "03"
                - generic [ref=e82]: Check the address, every time
            - listitem [ref=e83]:
              - link "04 Send the amount shown" [ref=e84] [cursor=pointer]:
                - /url: "#amount"
                - generic [ref=e85]: "04"
                - generic [ref=e86]: Send the amount shown
            - listitem [ref=e87]:
              - link "05 What happens next" [ref=e88] [cursor=pointer]:
                - /url: "#after"
                - generic [ref=e89]: "05"
                - generic [ref=e90]: What happens next
            - listitem [ref=e91]:
              - link "06 Stay safe" [ref=e92] [cursor=pointer]:
                - /url: "#safety"
                - generic [ref=e93]: "06"
                - generic [ref=e94]: Stay safe
        - generic [ref=e95]:
          - region "What you need" [ref=e96]:
            - paragraph [aria-hidden] [ref=e97]: "01"
            - heading "What you need" [level=2] [ref=e98]:
              - generic [ref=e99]: What
              - generic [ref=e101]: you
              - generic [ref=e103]: need
            - list [ref=e106]:
              - listitem [ref=e107]:
                - heading "A wallet with USDT" [level=3] [ref=e112]
                - paragraph [ref=e113]: Any wallet or exchange app that can send USDT, such as Trust Wallet, Binance or OKX.
              - listitem [ref=e114]:
                - heading "About ten minutes" [level=3] [ref=e119]
                - paragraph [ref=e120]: Checking the quote, sending, and a few minutes for the network to confirm.
              - listitem [ref=e121]:
                - heading "Where you're staying" [level=3] [ref=e126]
                - paragraph [ref=e127]: For cash, an address in Kuta or Denpasar. For a bank or e-wallet, the account details.
          - region "USDT travels on a network" [ref=e128]:
            - paragraph [aria-hidden] [ref=e129]: "02"
            - heading "USDT travels on a network" [level=2] [ref=e130]:
              - generic [ref=e131]: USDT
              - generic [ref=e133]: travels
              - generic [ref=e135]: "on"
              - generic [ref=e137]: a
              - generic [ref=e139]: network
            - generic [ref=e141]:
              - paragraph [ref=e142]: "The same USDT can move on different networks, like the same parcel on different roads. Your wallet and the LocaX address must be on the same road. Try it:"
              - generic [ref=e143]:
                - generic [ref=e144]:
                  - generic [ref=e145]:
                    - paragraph [ref=e146]: Your wallet sends on
                    - radiogroup "Your wallet sends on" [ref=e147]:
                      - radio "TRON (TRC-20)" [checked] [ref=e148]:
                        - text: TRON
                        - generic [ref=e150]: (TRC-20)
                      - radio "BNB Smart Chain (BEP-20)" [ref=e151]:
                        - text: BNB Smart Chain
                        - generic [ref=e152]: (BEP-20)
                      - radio "Ethereum (ERC-20)" [ref=e153]:
                        - text: Ethereum
                        - generic [ref=e154]: (ERC-20)
                  - generic [ref=e155]:
                    - paragraph [ref=e156]: The LocaX address is on
                    - radiogroup "The LocaX address is on" [ref=e157]:
                      - radio "TRON (TRC-20)" [checked] [ref=e158]:
                        - text: TRON
                        - generic [ref=e160]: (TRC-20)
                      - radio "BNB Smart Chain (BEP-20)" [ref=e161]:
                        - text: BNB Smart Chain
                        - generic [ref=e162]: (BEP-20)
                - generic [aria-hidden] [ref=e163]:
                  - generic [ref=e164]: W
                  - generic [ref=e166]: LX
                - status [ref=e167]:
                  - generic [ref=e171]: Same network. Your USDT arrives.
                - paragraph [ref=e172]: Your order page shows the network next to the address. Pick exactly that one in your wallet.
          - region "Check the address, every time" [ref=e173]:
            - paragraph [aria-hidden] [ref=e174]: "03"
            - heading "Check the address , every time" [level=2] [ref=e175]:
              - generic [ref=e176]: Check
              - generic [ref=e178]: the
              - generic [ref=e180]: address
              - generic [ref=e182]: ","
              - generic [ref=e184]: every
              - generic [ref=e186]: time
            - generic [ref=e188]:
              - paragraph [ref=e189]: Some malware swaps an address you copy for a lookalike. Compare the start, the middle and the end before you press send.
              - generic [ref=e190]:
                - generic [ref=e191]:
                  - generic [ref=e192]:
                    - paragraph [ref=e193]:
                      - generic [ref=e194]: Address on your order page
                      - generic [ref=e195]: Example, do not send
                    - paragraph [aria-hidden] [ref=e196]: TQ7nExampLeLocaXAddrDoNotSendXy4Ws
                  - generic [ref=e197]:
                    - paragraph [ref=e198]:
                      - generic [ref=e199]: Address you pasted
                      - generic [ref=e200]: Example, do not send
                    - paragraph [aria-hidden] [ref=e201]: TQ7nExampLeLocaXAbdrDoNotSendXy4Ws
                - button "Compare" [ref=e202]
                - status [ref=e203]
          - region "Send the amount shown" [ref=e204]:
            - paragraph [aria-hidden] [ref=e205]: "04"
            - heading "Send the amount shown" [level=2] [ref=e206]:
              - generic [ref=e207]: Send
              - generic [ref=e209]: the
              - generic [ref=e211]: amount
              - generic [ref=e213]: shown
            - generic [ref=e220]:
              - paragraph [ref=e221]: Send exactly the USDT your order asks for, before the timer runs out.
              - paragraph [ref=e222]: Your quote holds for a limited time. If it runs out, create a new order instead of sending.
              - paragraph [ref=e223]: Your wallet adds its own network fee on top. That fee is paid by you, to the network.
          - region "What happens next" [ref=e224]:
            - paragraph [aria-hidden] [ref=e225]: "05"
            - heading "What happens next" [level=2] [ref=e226]:
              - generic [ref=e227]: What
              - generic [ref=e229]: happens
              - generic [ref=e231]: next
            - generic [ref=e233]:
              - paragraph [ref=e234]: "A person checks every deposit by hand, then pays out. There are no emails or messages: your order page updates itself."
              - list [ref=e235]:
                - listitem [ref=e237]:
                  - generic [aria-hidden] [ref=e238]: "1"
                  - paragraph [ref=e239]: We see your deposit
                - listitem [ref=e240]:
                  - generic [aria-hidden] [ref=e241]: "2"
                  - paragraph [ref=e242]: We check it and your details
                - listitem [ref=e243]:
                  - generic [aria-hidden] [ref=e244]: "3"
                  - paragraph [ref=e245]: Your Rupiah is paid out
              - link "Track an order →" [ref=e246] [cursor=pointer]:
                - /url: /en/track
          - region "Stay safe" [ref=e247]:
            - paragraph [aria-hidden] [ref=e248]: "06"
            - heading "Stay safe" [level=2] [ref=e249]:
              - generic [ref=e250]: Stay
              - generic [ref=e252]: safe
            - list [ref=e255]:
              - listitem [ref=e256]:
                - heading "We never message you first" [level=3] [ref=e262]
                - paragraph [ref=e263]: Nobody from LocaX will contact you with a new address or a better deal.
              - listitem [ref=e264]:
                - heading "Never share your recovery phrase" [level=3] [ref=e269]
                - paragraph [ref=e270]: No one needs it to send you Rupiah. Anyone who asks is trying to take your money.
              - listitem [ref=e271]:
                - heading "Only your own order page" [level=3] [ref=e276]
                - paragraph [ref=e277]: Send only to the address shown on the order you created, on this website.
      - generic [ref=e279]:
        - heading "Ready ? See what you'll receive" [level=2] [ref=e280]:
          - generic [ref=e281]: Ready
          - generic [ref=e283]: "?"
          - generic [ref=e285]: See
          - generic [ref=e287]: what
          - generic [ref=e289]: you'll
          - generic [ref=e291]: receive
        - paragraph [ref=e293]: The calculator shows every fee before you commit to anything.
        - generic [ref=e294]:
          - link "Try Calculator" [ref=e296] [cursor=pointer]:
            - /url: /en#calculator
          - link "Track order" [ref=e297] [cursor=pointer]:
            - /url: /en/track
  - contentinfo [ref=e298]:
    - generic [ref=e300]:
      - paragraph [ref=e301]: USDT to Rupiah for travelers in Indonesia.
      - navigation "Legal" [ref=e302]:
        - heading "Legal" [level=2] [ref=e303]
        - list [ref=e304]:
          - listitem [ref=e305]:
            - link "Terms of Service" [ref=e306] [cursor=pointer]:
              - /url: /en/terms
          - listitem [ref=e307]:
            - link "Privacy Policy" [ref=e308] [cursor=pointer]:
              - /url: /en/privacy
          - listitem [ref=e309]:
            - link "Risk Disclosure" [ref=e310] [cursor=pointer]:
              - /url: /en/risk-disclosure
    - generic [ref=e311]:
      - paragraph [ref=e312]: LocaX is in development and is not yet accepting orders. Crypto assets are volatile and carry risk. Nothing on this site is financial advice.
      - paragraph [ref=e313]: © 2026 LocaX. All rights reserved.
    - generic [aria-hidden] [ref=e314]:
      - generic [ref=e315]: L
      - generic [ref=e317]: o
      - generic [ref=e319]: c
      - generic [ref=e321]: a
      - generic [ref=e323]: X
  - button "Open Next.js Dev Tools" [ref=e330] [cursor=pointer]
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