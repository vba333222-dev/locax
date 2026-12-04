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
          - link "Guide" [ref=e22] [cursor=pointer]:
            - /url: /en/guide
        - listitem [ref=e25]:
          - link "Track order" [ref=e26] [cursor=pointer]:
            - /url: /en/track
        - listitem [ref=e28]:
          - link "FAQ" [ref=e29] [cursor=pointer]:
            - /url: /en#faq
      - generic [ref=e31]:
        - generic [ref=e32]:
          - link "English" [ref=e33] [cursor=pointer]:
            - /url: /en/guide
            - generic [ref=e35]: EN
          - link "Русский" [ref=e36] [cursor=pointer]:
            - /url: /ru/guide
            - generic [ref=e37]: RU
          - link "中文" [ref=e38] [cursor=pointer]:
            - /url: /zh/guide
            - generic [ref=e39]: 中
          - link "日本語" [ref=e40] [cursor=pointer]:
            - /url: /ja/guide
            - generic [ref=e41]: 日
        - link "Try Calculator" [ref=e43] [cursor=pointer]:
          - /url: /en#calculator
  - main [ref=e46]:
    - generic [ref=e47]:
      - generic [ref=e49]:
        - paragraph [ref=e50]: 5 minute read
        - heading "Your first exchange, step by step" [level=1] [ref=e51]:
          - generic [ref=e52]: Your
          - generic [ref=e54]: first
          - generic [ref=e56]: exchange,
          - generic [ref=e58]: step
          - generic [ref=e60]: by
          - generic [ref=e62]: step
        - paragraph [ref=e64]: Never sent USDT before? This takes five minutes and covers the two mistakes that can't be undone.
      - generic [ref=e66]:
        - navigation "Contents" [ref=e67]:
          - paragraph [ref=e68]: Contents
          - list [ref=e71]:
            - listitem [ref=e72]:
              - link "01 What you need" [ref=e73] [cursor=pointer]:
                - /url: "#need"
                - generic [ref=e75]: "01"
                - generic [ref=e76]: What you need
            - listitem [ref=e77]:
              - link "02 USDT travels on a network" [ref=e78] [cursor=pointer]:
                - /url: "#networks"
                - generic [ref=e79]: "02"
                - generic [ref=e80]: USDT travels on a network
            - listitem [ref=e81]:
              - link "03 Check the address, every time" [ref=e82] [cursor=pointer]:
                - /url: "#address"
                - generic [ref=e83]: "03"
                - generic [ref=e84]: Check the address, every time
            - listitem [ref=e85]:
              - link "04 Send the amount shown" [ref=e86] [cursor=pointer]:
                - /url: "#amount"
                - generic [ref=e87]: "04"
                - generic [ref=e88]: Send the amount shown
            - listitem [ref=e89]:
              - link "05 What happens next" [ref=e90] [cursor=pointer]:
                - /url: "#after"
                - generic [ref=e91]: "05"
                - generic [ref=e92]: What happens next
            - listitem [ref=e93]:
              - link "06 Stay safe" [ref=e94] [cursor=pointer]:
                - /url: "#safety"
                - generic [ref=e95]: "06"
                - generic [ref=e96]: Stay safe
        - generic [ref=e97]:
          - region "What you need" [ref=e98]:
            - paragraph [aria-hidden] [ref=e99]: "01"
            - heading "What you need" [level=2] [ref=e100]:
              - generic [ref=e101]: What
              - generic [ref=e103]: you
              - generic [ref=e105]: need
            - list [ref=e108]:
              - listitem [ref=e109]:
                - heading "A wallet with USDT" [level=3] [ref=e114]
                - paragraph [ref=e115]: Any wallet or exchange app that can send USDT, such as Trust Wallet, Binance or OKX.
              - listitem [ref=e116]:
                - heading "About ten minutes" [level=3] [ref=e121]
                - paragraph [ref=e122]: Checking the quote, sending, and a few minutes for the network to confirm.
              - listitem [ref=e123]:
                - heading "Where you're staying" [level=3] [ref=e128]
                - paragraph [ref=e129]: For cash, an address in Kuta or Denpasar. For a bank or e-wallet, the account details.
          - region "USDT travels on a network" [ref=e130]:
            - paragraph [aria-hidden] [ref=e131]: "02"
            - heading "USDT travels on a network" [level=2] [ref=e132]:
              - generic [ref=e133]: USDT
              - generic [ref=e135]: travels
              - generic [ref=e137]: "on"
              - generic [ref=e139]: a
              - generic [ref=e141]: network
            - generic [ref=e143]:
              - paragraph [ref=e144]: "The same USDT can move on different networks, like the same parcel on different roads. Your wallet and the LocaX address must be on the same road. Try it:"
              - generic [ref=e145]:
                - generic [ref=e146]:
                  - generic [ref=e147]:
                    - paragraph [ref=e148]: Your wallet sends on
                    - radiogroup "Your wallet sends on" [ref=e149]:
                      - radio "TRON (TRC-20)" [checked] [ref=e150]:
                        - text: TRON
                        - generic [ref=e152]: (TRC-20)
                      - radio "BNB Smart Chain (BEP-20)" [ref=e153]:
                        - text: BNB Smart Chain
                        - generic [ref=e154]: (BEP-20)
                      - radio "Ethereum (ERC-20)" [ref=e155]:
                        - text: Ethereum
                        - generic [ref=e156]: (ERC-20)
                  - generic [ref=e157]:
                    - paragraph [ref=e158]: The LocaX address is on
                    - radiogroup "The LocaX address is on" [ref=e159]:
                      - radio "TRON (TRC-20)" [checked] [ref=e160]:
                        - text: TRON
                        - generic [ref=e162]: (TRC-20)
                      - radio "BNB Smart Chain (BEP-20)" [ref=e163]:
                        - text: BNB Smart Chain
                        - generic [ref=e164]: (BEP-20)
                - generic [aria-hidden] [ref=e165]:
                  - generic [ref=e166]: W
                  - generic [ref=e168]: LX
                - status [ref=e169]:
                  - generic [ref=e173]: Same network. Your USDT arrives.
                - paragraph [ref=e174]: Your order page shows the network next to the address. Pick exactly that one in your wallet.
          - region "Check the address, every time" [ref=e175]:
            - paragraph [aria-hidden] [ref=e176]: "03"
            - heading "Check the address, every time" [level=2] [ref=e177]:
              - generic [ref=e178]: Check
              - generic [ref=e180]: the
              - generic [ref=e182]: address,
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
        - heading "Ready? See what you'll receive" [level=2] [ref=e280]:
          - generic [ref=e281]: Ready?
          - generic [ref=e283]: See
          - generic [ref=e285]: what
          - generic [ref=e287]: you'll
          - generic [ref=e289]: receive
        - paragraph [ref=e291]: The calculator shows every fee before you commit to anything.
        - generic [ref=e292]:
          - link "Try Calculator" [ref=e294] [cursor=pointer]:
            - /url: /en#calculator
          - link "Track order" [ref=e295] [cursor=pointer]:
            - /url: /en/track
  - contentinfo [ref=e296]:
    - generic [ref=e298]:
      - paragraph [ref=e299]: USDT to Rupiah for travelers in Indonesia.
      - navigation "Explore" [ref=e300]:
        - heading "Explore" [level=2] [ref=e301]
        - list [ref=e302]:
          - listitem [ref=e303]:
            - link "Guide" [ref=e304] [cursor=pointer]:
              - /url: /en/guide
          - listitem [ref=e305]:
            - link "Track order" [ref=e306] [cursor=pointer]:
              - /url: /en/track
      - navigation "Legal" [ref=e307]:
        - heading "Legal" [level=2] [ref=e308]
        - list [ref=e309]:
          - listitem [ref=e310]:
            - link "Terms of Service" [ref=e311] [cursor=pointer]:
              - /url: /en/terms
          - listitem [ref=e312]:
            - link "Privacy Policy" [ref=e313] [cursor=pointer]:
              - /url: /en/privacy
          - listitem [ref=e314]:
            - link "Risk Disclosure" [ref=e315] [cursor=pointer]:
              - /url: /en/risk-disclosure
    - generic [ref=e316]:
      - paragraph [ref=e317]: LocaX is in development and is not yet accepting orders. Crypto assets are volatile and carry risk. Nothing on this site is financial advice.
      - paragraph [ref=e318]: © 2026 LocaX. All rights reserved.
    - generic [aria-hidden] [ref=e319]:
      - generic [ref=e320]: L
      - generic [ref=e322]: o
      - generic [ref=e324]: c
      - generic [ref=e326]: a
      - generic [ref=e328]: X
  - button "Open Next.js Dev Tools" [ref=e335] [cursor=pointer]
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