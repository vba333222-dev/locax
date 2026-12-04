# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: site.spec.ts >> zh/terms loads, has one h1, no overflow, no console errors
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
            - /url: /en/terms
            - generic [ref=e33]: EN
          - link "Русский" [ref=e34] [cursor=pointer]:
            - /url: /ru/terms
            - generic [ref=e35]: RU
          - link "中文" [ref=e36] [cursor=pointer]:
            - /url: /zh/terms
            - generic [ref=e38]: 中
          - link "日本語" [ref=e39] [cursor=pointer]:
            - /url: /ja/terms
            - generic [ref=e40]: 日
        - link "试用计算器" [ref=e42] [cursor=pointer]:
          - /url: /zh#calculator
  - main [ref=e45]:
    - generic [ref=e47]:
      - generic [ref=e48]:
        - heading "服务 条款" [level=1] [ref=e49]:
          - generic [ref=e50]: 服务
          - generic [ref=e52]: 条款
        - paragraph [ref=e54]: 模板文本，尚待合格法律顾问审阅，非最终版本。
      - generic [ref=e56]:
        - navigation "服务条款" [ref=e58]:
          - list [ref=e59]:
            - listitem [ref=e60]:
              - link "1. 服务内容" [ref=e62] [cursor=pointer]:
                - /url: "#s0"
            - listitem [ref=e63]:
              - link "2. 报价与费用" [ref=e64] [cursor=pointer]:
                - /url: "#s1"
            - listitem [ref=e65]:
              - link "3. 资金发送" [ref=e66] [cursor=pointer]:
                - /url: "#s2"
            - listitem [ref=e67]:
              - link "4. 核实与审查" [ref=e68] [cursor=pointer]:
                - /url: "#s3"
            - listitem [ref=e69]:
              - link "5. 责任限制" [ref=e70] [cursor=pointer]:
                - /url: "#s4"
            - listitem [ref=e71]:
              - link "6. 条款变更" [ref=e72] [cursor=pointer]:
                - /url: "#s5"
        - generic [ref=e73]:
          - region "1. 服务内容" [ref=e74]:
            - heading "1. 服务内容" [level=2] [ref=e75]
            - paragraph [ref=e76]: LocaX 提供将您持有的 USDT 兑换为印尼盾的服务，并按结账时所示方式付款。
            - paragraph [ref=e77]: 本服务并非面向所有人，其可用性可能随时变更。
          - region "2. 报价与费用" [ref=e78]:
            - heading "2. 报价与费用" [level=2] [ref=e79]
            - paragraph [ref=e80]: 每笔订单将汇率、服务费、网络费及配送费（如适用）逐项列示。
            - paragraph [ref=e81]: 报价在所示期限内有效。过期后需重新报价。
          - region "3. 资金发送" [ref=e82]:
            - heading "3. 资金发送" [level=2] [ref=e83]
            - paragraph [ref=e84]: 您有责任通过正确的网络向订单所示地址发送正确金额。
            - paragraph [ref=e85]: 发到错误地址或网络的资金可能丢失。
          - region "4. 核实与审查" [ref=e86]:
            - heading "4. 核实与审查" [level=2] [ref=e87]
            - paragraph [ref=e88]: 付款前我们会核实款项。订单可能被暂缓审查，并可能要求身份核验。
            - paragraph [ref=e89]: 在法律要求或出于风险原因时，我们可拒绝或取消订单。
          - region "5. 责任限制" [ref=e90]:
            - heading "5. 责任限制" [level=2] [ref=e91]
            - paragraph [ref=e92]: 在法律允许的范围内，LocaX 对因区块链延迟、市场波动或其无法控制的事件造成的损失不承担责任。
          - region "6. 条款变更" [ref=e93]:
            - heading "6. 条款变更" [level=2] [ref=e94]
            - paragraph [ref=e95]: 本条款可能更新，以本页面显示的版本为准。
  - contentinfo [ref=e96]:
    - generic [ref=e98]:
      - paragraph [ref=e99]: 为印尼旅客提供 USDT 兑印尼盾服务。
      - navigation "浏览" [ref=e100]:
        - heading "浏览" [level=2] [ref=e101]
        - list [ref=e102]:
          - listitem [ref=e103]:
            - link "新手指南" [ref=e104] [cursor=pointer]:
              - /url: /zh/guide
          - listitem [ref=e105]:
            - link "查询订单" [ref=e106] [cursor=pointer]:
              - /url: /zh/track
      - navigation "法律信息" [ref=e107]:
        - heading "法律信息" [level=2] [ref=e108]
        - list [ref=e109]:
          - listitem [ref=e110]:
            - link "服务条款" [ref=e111] [cursor=pointer]:
              - /url: /zh/terms
          - listitem [ref=e112]:
            - link "隐私政策" [ref=e113] [cursor=pointer]:
              - /url: /zh/privacy
          - listitem [ref=e114]:
            - link "风险披露" [ref=e115] [cursor=pointer]:
              - /url: /zh/risk-disclosure
    - generic [ref=e116]:
      - paragraph [ref=e117]: LocaX 仍在开发中，尚未接受订单。加密资产价格波动大，存在风险。本网站内容不构成任何财务建议。
      - paragraph [ref=e118]: © 2026 LocaX。保留所有权利。
    - generic [aria-hidden] [ref=e119]:
      - generic [ref=e120]: L
      - generic [ref=e122]: o
      - generic [ref=e124]: c
      - generic [ref=e126]: a
      - generic [ref=e128]: X
  - button "Open Next.js Dev Tools" [ref=e135] [cursor=pointer]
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