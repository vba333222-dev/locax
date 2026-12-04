# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: site.spec.ts >> zh/ loads, has one h1, no overflow, no console errors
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
            - /url: /en
            - generic [ref=e33]: EN
          - link "Русский" [ref=e34] [cursor=pointer]:
            - /url: /ru
            - generic [ref=e35]: RU
          - link "中文" [ref=e36] [cursor=pointer]:
            - /url: /zh
            - generic [ref=e38]: 中
          - link "日本語" [ref=e39] [cursor=pointer]:
            - /url: /ja
            - generic [ref=e40]: 日
        - link "试用计算器" [ref=e42] [cursor=pointer]:
          - /url: /zh#calculator
  - main [ref=e45]:
    - generic [ref=e46]:
      - generic [ref=e48]:
        - generic [ref=e49]:
          - heading "USDT 换 印尼 盾。 现金 送到 库 塔 和 登 巴 萨。" [level=1] [ref=e50]:
            - generic [ref=e51]:
              - generic [ref=e52]: USDT
              - generic [ref=e54]: 换
              - generic [ref=e56]: 印尼
              - generic [ref=e58]: 盾。
            - generic [ref=e60]:
              - generic [ref=e61]: 现金
              - generic [ref=e63]: 送到
              - generic [ref=e65]: 库
              - generic [ref=e67]: 塔
              - generic [ref=e69]: 和
              - generic [ref=e71]: 登
              - generic [ref=e73]: 巴
              - generic [ref=e75]: 萨。
          - paragraph [ref=e77]: 为旅客提供透明的 USDT 兑印尼盾服务，在巴厘岛部分区域可将现金送到您的住处。
        - region "兑换计算器" [ref=e79]:
          - generic [ref=e80]:
            - heading "兑换计算器" [level=2] [ref=e81]
            - generic [ref=e82]: 演示汇率，非实时
          - generic [ref=e84]:
            - generic [ref=e85]:
              - generic [ref=e86]: 您支付
              - generic [ref=e87]:
                - textbox "您支付" [ref=e88]: "1000"
                - generic [ref=e89]: USDT
              - paragraph [ref=e90]: 最低 20 · 最高 5,000 USDT
            - generic [ref=e91]:
              - paragraph [ref=e92]: 您将收到（预估）
              - paragraph [ref=e93]:
                - generic [ref=e94]:
                  - generic [ref=e95]: Rp16,137,000
                  - generic [aria-hidden] [ref=e96]:
                    - generic [ref=e97]: R
                    - generic [ref=e98]: p
                    - generic [ref=e99]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e100]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e101]: ","
                    - generic [ref=e102]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e103]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e104]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e105]: ","
                    - generic [ref=e106]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e107]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e108]: 0 1 2 3 4 5 6 7 8 9
                - generic [ref=e109]: IDR
              - list [ref=e115]:
                - listitem [ref=e116]:
                  - generic [ref=e118]: 预估到账
                  - generic [ref=e119]: 97.8%
                - listitem [ref=e120]:
                  - generic [ref=e122]: 服务费
                  - generic [ref=e123]: 2.0%
                - listitem [ref=e124]:
                  - generic [ref=e126]: 网络费
                  - generic [ref=e127]: 0.2%
            - generic [ref=e128]:
              - generic [ref=e129]:
                - generic [ref=e130]:
                  - generic [ref=e131]: 网络
                  - combobox "网络" [ref=e133] [cursor=pointer]:
                    - option "TRON (TRC-20)" [selected]
                    - option "BNB Smart Chain (BEP-20)"
                  - paragraph [ref=e134]: 您发送 USDT 所用的区块链。请选择与钱包一致的网络。
                - link "第一次用 USDT？5 分钟读懂" [ref=e135] [cursor=pointer]:
                  - /url: /zh/guide
              - generic [ref=e136]:
                - paragraph [ref=e137]: 收款方式
                - radiogroup "收款方式" [ref=e138]:
                  - radio "现金配送" [checked] [ref=e139]
                  - radio "银行转账" [ref=e141]
                  - radio "电子钱包" [ref=e142]
            - generic [ref=e143]:
              - paragraph [ref=e144]: 配送区域
              - radiogroup "配送区域" [ref=e145]:
                - radio "库塔 Rp50,000" [checked] [ref=e146]:
                  - generic [ref=e151]:
                    - generic [ref=e152]: 库塔
                    - generic [ref=e153]: Rp50,000
                - radio "登巴萨 Rp60,000" [ref=e154]:
                  - generic [ref=e158]:
                    - generic [ref=e159]: 登巴萨
                    - generic [ref=e160]: Rp60,000
            - generic [ref=e161]:
              - paragraph [ref=e162]: 尚未开放下单，当前数字仅供预览。
              - link "查看后续步骤" [ref=e163] [cursor=pointer]:
                - /url: "#route"
      - generic [ref=e166]:
        - generic [ref=e167]:
          - paragraph [aria-hidden] [ref=e168]: "01"
          - heading "确认 之前， 所有 费用 一目了然" [level=2] [ref=e169]:
            - generic [ref=e170]: 确认
            - generic [ref=e172]: 之前，
            - generic [ref=e174]: 所有
            - generic [ref=e176]: 费用
            - generic [ref=e178]: 一目了然
          - paragraph [ref=e180]: 现金送达需另付配送费，金额因区域而异。
          - generic [ref=e181]:
            - generic [ref=e182]: 演示汇率，非实时
            - paragraph [ref=e184]: 服务费从折算金额中扣除。 各收款方式是否可用可能有所变化。
            - paragraph [ref=e185]: 此汇率仅为预览用的占位数值。实时市场汇率将在后续版本接入。
        - generic [ref=e186]:
          - heading "明细" [level=3] [ref=e187]
          - generic [ref=e189]:
            - generic [ref=e190]:
              - term [ref=e191]:
                - text: USDT/IDR 汇率
                - generic [ref=e192]: 1 USDT
              - definition [ref=e193]: Rp16,500
            - generic [ref=e194]:
              - term [ref=e195]:
                - text: 折算金额
                - generic [ref=e196]: 1,000 USDT × Rp16,500
              - definition [ref=e197]: Rp16,500,000
            - generic [ref=e198]:
              - term [ref=e199]: 服务费 (2%)
              - definition [ref=e200]: −Rp330,000
            - generic [ref=e201]:
              - term [ref=e202]:
                - text: 网络费 (TRC-20)
                - generic [ref=e203]: 2 USDT
              - definition [ref=e204]: −Rp33,000
            - generic [ref=e206]:
              - term [ref=e207]: 预估到账
              - definition [ref=e208]: Rp16,137,000
            - generic [ref=e209]:
              - term [ref=e210]:
                - text: 配送费 (库塔)
                - generic [ref=e211]: 与到账金额分开收取。
              - definition [ref=e212]: Rp50,000
      - generic [ref=e214]:
        - generic [ref=e215]:
          - paragraph [aria-hidden] [ref=e216]: "02"
          - generic [ref=e217]:
            - heading "使用 流程" [level=2] [ref=e218]:
              - generic [ref=e219]: 使用
              - generic [ref=e221]: 流程
            - paragraph [ref=e223]: 四步完成：从钱包里的 USDT 到手中的印尼盾。
        - list [ref=e228]:
          - listitem [ref=e229]:
            - generic [aria-hidden] [ref=e230]: "01"
            - heading "输入 USDT 金额" [level=3] [ref=e231]
            - paragraph [ref=e232]: 告诉我们兑换数量，并选择收款方式。
          - listitem [ref=e233]:
            - generic [aria-hidden] [ref=e234]: "02"
            - heading "核对汇率与费用" [level=3] [ref=e235]
            - paragraph [ref=e236]: 确认之前，汇率、服务费、网络费和配送费会逐项列出。
          - listitem [ref=e237]:
            - generic [aria-hidden] [ref=e238]: "03"
            - heading "通过所选网络发送 USDT" [level=3] [ref=e239]
            - paragraph [ref=e240]: 使用订单中显示的钱包地址和网络。网络必须完全一致。
          - listitem [ref=e241]:
            - generic [aria-hidden] [ref=e242]: "04"
            - heading "收取印尼盾" [level=3] [ref=e243]
            - paragraph [ref=e244]: 款项核实后，我们通过现金配送、银行转账或电子钱包付款。
      - generic [ref=e246]:
        - paragraph [aria-hidden] [ref=e247]: "03"
        - generic [ref=e248]:
          - heading "巴 厘 岛 现金 配送 区域" [level=2] [ref=e249]:
            - generic [ref=e250]: 巴
            - generic [ref=e252]: 厘
            - generic [ref=e254]: 岛
            - generic [ref=e256]: 现金
            - generic [ref=e258]: 配送
            - generic [ref=e260]: 区域
          - paragraph [ref=e262]: 计划覆盖区域。目前尚未开放下单。
        - generic [ref=e264]:
          - article [ref=e266]:
            - heading "库塔" [level=3] [ref=e268]
            - paragraph [ref=e276]: 靠近机场的热闹海滩，商店和夜生活丰富。
            - generic [ref=e277]:
              - generic [ref=e278]:
                - term [ref=e279]: 预估配送费
                - definition [ref=e280]: Rp50,000
              - generic [ref=e281]:
                - term [ref=e282]: 预估时间
                - definition [ref=e283]: 2–4 小时
            - generic [ref=e284]:
              - generic [ref=e285]: 计划开通
              - button "选择此区域" [pressed] [ref=e287]
          - article [ref=e289]:
            - heading "登巴萨" [level=3] [ref=e291]
            - paragraph [ref=e299]: 巴厘岛首府，有本地市场和日常城市生活。
            - generic [ref=e300]:
              - generic [ref=e301]:
                - term [ref=e302]: 预估配送费
                - definition [ref=e303]: Rp60,000
              - generic [ref=e304]:
                - term [ref=e305]: 预估时间
                - definition [ref=e306]: 2–4 小时
            - generic [ref=e307]:
              - generic [ref=e308]: 计划开通
              - button "选择此区域" [ref=e310]
        - paragraph [ref=e311]: 以上数值仅供示意。费用、时间和可用性由运营方设定，可能随时变更而不另行通知。配送时间为预估，并非保证。
      - generic [ref=e313]:
        - generic [ref=e314]:
          - paragraph [aria-hidden] [ref=e315]: "04"
          - heading "常见 问题" [level=2] [ref=e316]:
            - generic [ref=e317]: 常见
            - generic [ref=e319]: 问题
          - paragraph [ref=e321]: 旅客最常问的问题，简明解答。
          - link "第一次用 USDT？5 分钟读懂" [ref=e322] [cursor=pointer]:
            - /url: /zh/guide
        - generic [ref=e323]:
          - group [ref=e324]:
            - generic "什么是 USDT？" [ref=e325] [cursor=pointer]
          - group [ref=e328]:
            - generic "支持哪些区块链网络？" [ref=e329] [cursor=pointer]
          - group [ref=e332]:
            - generic "发错网络会怎样？" [ref=e333] [cursor=pointer]
          - group [ref=e336]:
            - generic "什么是 Gas 费？" [ref=e337] [cursor=pointer]
          - group [ref=e340]:
            - generic "没有印尼银行账户可以兑换吗？" [ref=e341] [cursor=pointer]
          - group [ref=e344]:
            - generic "兑换需要多长时间？" [ref=e345] [cursor=pointer]
      - generic [ref=e349]:
        - heading "想看看 您 的 数字 吗？" [level=2] [ref=e350]:
          - generic [ref=e351]: 想看看
          - generic [ref=e353]: 您
          - generic [ref=e355]: 的
          - generic [ref=e357]: 数字
          - generic [ref=e359]: 吗？
        - paragraph [ref=e361]: 用计算器预览兑换结果，所有费用一目了然。
        - generic [ref=e362]:
          - link "试用计算器" [ref=e364] [cursor=pointer]:
            - /url: "#calculator"
          - link "第一次使用 USDT？先看新手指南" [ref=e365] [cursor=pointer]:
            - /url: /zh/guide
  - contentinfo [ref=e366]:
    - generic [ref=e368]:
      - paragraph [ref=e369]: 为印尼旅客提供 USDT 兑印尼盾服务。
      - navigation "浏览" [ref=e370]:
        - heading "浏览" [level=2] [ref=e371]
        - list [ref=e372]:
          - listitem [ref=e373]:
            - link "新手指南" [ref=e374] [cursor=pointer]:
              - /url: /zh/guide
          - listitem [ref=e375]:
            - link "查询订单" [ref=e376] [cursor=pointer]:
              - /url: /zh/track
      - navigation "法律信息" [ref=e377]:
        - heading "法律信息" [level=2] [ref=e378]
        - list [ref=e379]:
          - listitem [ref=e380]:
            - link "服务条款" [ref=e381] [cursor=pointer]:
              - /url: /zh/terms
          - listitem [ref=e382]:
            - link "隐私政策" [ref=e383] [cursor=pointer]:
              - /url: /zh/privacy
          - listitem [ref=e384]:
            - link "风险披露" [ref=e385] [cursor=pointer]:
              - /url: /zh/risk-disclosure
    - generic [ref=e386]:
      - paragraph [ref=e387]: LocaX 仍在开发中，尚未接受订单。加密资产价格波动大，存在风险。本网站内容不构成任何财务建议。
      - paragraph [ref=e388]: © 2026 LocaX。保留所有权利。
    - generic [aria-hidden] [ref=e389]:
      - generic [ref=e390]: L
      - generic [ref=e392]: o
      - generic [ref=e394]: c
      - generic [ref=e396]: a
      - generic [ref=e398]: X
  - button "Open Next.js Dev Tools" [ref=e405] [cursor=pointer]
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