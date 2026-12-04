# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: site.spec.ts >> zh/risk-disclosure loads, has one h1, no overflow, no console errors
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
  - link "跳到正文" [ref=e2] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=e3]:
    - navigation "Main" [ref=e6]:
      - link "LocaX 首页" [ref=e8] [cursor=pointer]:
        - /url: /zh
        - generic [ref=e9]: LocaX
      - list [ref=e17]:
        - listitem [ref=e18]:
          - link "使用流程" [ref=e19] [cursor=pointer]:
            - /url: /zh#route
        - listitem [ref=e21]:
          - link "新手指南" [ref=e22] [cursor=pointer]:
            - /url: /zh/guide
        - listitem [ref=e24]:
          - link "查询订单" [ref=e25] [cursor=pointer]:
            - /url: /zh/track
        - listitem [ref=e27]:
          - link "常见问题" [ref=e28] [cursor=pointer]:
            - /url: /zh#faq
      - generic [ref=e30]:
        - generic [ref=e31]:
          - link "English" [ref=e32] [cursor=pointer]:
            - /url: /en/risk-disclosure
            - generic [ref=e33]: EN
          - link "Русский" [ref=e34] [cursor=pointer]:
            - /url: /ru/risk-disclosure
            - generic [ref=e35]: RU
          - link "中文" [ref=e36] [cursor=pointer]:
            - /url: /zh/risk-disclosure
            - generic [ref=e38]: 中
          - link "日本語" [ref=e39] [cursor=pointer]:
            - /url: /ja/risk-disclosure
            - generic [ref=e40]: 日
        - link "试用计算器" [ref=e42] [cursor=pointer]:
          - /url: /zh#calculator
  - main [ref=e45]:
    - generic [ref=e47]:
      - generic [ref=e48]:
        - heading "风险 披露" [level=1] [ref=e49]:
          - generic [ref=e50]: 风险
          - generic [ref=e52]: 披露
        - paragraph [ref=e54]: 模板文本，尚待合格法律顾问审阅，非最终版本。
      - generic [ref=e56]:
        - navigation "风险披露" [ref=e58]:
          - list [ref=e59]:
            - listitem [ref=e60]:
              - link "市场风险" [ref=e62] [cursor=pointer]:
                - /url: "#s0"
            - listitem [ref=e63]:
              - link "网络风险" [ref=e64] [cursor=pointer]:
                - /url: "#s1"
            - listitem [ref=e65]:
              - link "报价风险" [ref=e66] [cursor=pointer]:
                - /url: "#s2"
            - listitem [ref=e67]:
              - link "服务风险" [ref=e68] [cursor=pointer]:
                - /url: "#s3"
            - listitem [ref=e69]:
              - link "配送风险" [ref=e70] [cursor=pointer]:
                - /url: "#s4"
            - listitem [ref=e71]:
              - link "监管风险" [ref=e72] [cursor=pointer]:
                - /url: "#s5"
            - listitem [ref=e73]:
              - link "非投资建议" [ref=e74] [cursor=pointer]:
                - /url: "#s6"
        - generic [ref=e75]:
          - region "市场风险" [ref=e76]:
            - heading "市场风险" [level=2] [ref=e77]
            - paragraph [ref=e78]: 加密资产价格和 USDT/IDR 汇率可能快速变化。USDT 的交易价格可能偏离一美元。
          - region "网络风险" [ref=e79]:
            - heading "网络风险" [level=2] [ref=e80]
            - paragraph [ref=e81]: 区块链转账通常不可撤销。发错网络或地址可能造成永久损失。
          - region "报价风险" [ref=e82]:
            - heading "报价风险" [level=2] [ref=e83]
            - paragraph [ref=e84]: 报价仅在限定时间内有效。迟到的款项可能被重新报价或审查。
          - region "服务风险" [ref=e85]:
            - heading "服务风险" [level=2] [ref=e86]
            - paragraph [ref=e87]: 服务可能暂停或受限，包括市场数据不可用时。配送时间为预估。
          - region "配送风险" [ref=e88]:
            - heading "配送风险" [level=2] [ref=e89]
            - paragraph [ref=e90]: 现金配送取决于配送员和当地情况，可能延迟或无法提供。
          - region "监管风险" [ref=e91]:
            - heading "监管风险" [level=2] [ref=e92]
            - paragraph [ref=e93]: 印尼的加密资产法规可能变化，并影响本服务。
          - region "非投资建议" [ref=e94]:
            - heading "非投资建议" [level=2] [ref=e95]
            - paragraph [ref=e96]: LocaX 是兑换服务。本网站并未将 USDT 作为在印尼购买商品和服务的支付手段进行推介。本网站内容不构成财务、法律或税务建议。
  - contentinfo [ref=e97]:
    - generic [ref=e99]:
      - paragraph [ref=e100]: 为印尼旅客提供 USDT 兑印尼盾服务。
      - navigation "浏览" [ref=e101]:
        - heading "浏览" [level=2] [ref=e102]
        - list [ref=e103]:
          - listitem [ref=e104]:
            - link "新手指南" [ref=e105] [cursor=pointer]:
              - /url: /zh/guide
          - listitem [ref=e106]:
            - link "查询订单" [ref=e107] [cursor=pointer]:
              - /url: /zh/track
      - navigation "法律信息" [ref=e108]:
        - heading "法律信息" [level=2] [ref=e109]
        - list [ref=e110]:
          - listitem [ref=e111]:
            - link "服务条款" [ref=e112] [cursor=pointer]:
              - /url: /zh/terms
          - listitem [ref=e113]:
            - link "隐私政策" [ref=e114] [cursor=pointer]:
              - /url: /zh/privacy
          - listitem [ref=e115]:
            - link "风险披露" [ref=e116] [cursor=pointer]:
              - /url: /zh/risk-disclosure
    - generic [ref=e117]:
      - paragraph [ref=e118]: LocaX 仍在开发中，尚未接受订单。加密资产价格波动大，存在风险。本网站内容不构成任何财务建议。
      - paragraph [ref=e119]: © 2026 LocaX。保留所有权利。
    - generic [aria-hidden] [ref=e120]:
      - generic [ref=e121]: L
      - generic [ref=e123]: o
      - generic [ref=e125]: c
      - generic [ref=e127]: a
      - generic [ref=e129]: X
  - button "Open Next.js Dev Tools" [ref=e136] [cursor=pointer]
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