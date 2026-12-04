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
      - button "打开菜单" [ref=e17]
  - main [ref=e19]:
    - generic [ref=e20]:
      - generic [ref=e22]:
        - generic [ref=e23]:
          - heading "USDT 换 印尼 盾。 现金 送到 库 塔 和 登 巴 萨。" [level=1] [ref=e24]:
            - generic [ref=e25]:
              - generic [ref=e26]: USDT
              - generic [ref=e28]: 换
              - generic [ref=e30]: 印尼
              - generic [ref=e32]: 盾。
            - generic [ref=e34]:
              - generic [ref=e35]: 现金
              - generic [ref=e37]: 送到
              - generic [ref=e39]: 库
              - generic [ref=e41]: 塔
              - generic [ref=e43]: 和
              - generic [ref=e45]: 登
              - generic [ref=e47]: 巴
              - generic [ref=e49]: 萨。
          - paragraph [ref=e51]: 为旅客提供透明的 USDT 兑印尼盾服务，在巴厘岛部分区域可将现金送到您的住处。
        - region "兑换计算器" [ref=e53]:
          - generic [ref=e54]:
            - heading "兑换计算器" [level=2] [ref=e55]
            - generic [ref=e56]: 演示汇率，非实时
          - generic [ref=e58]:
            - generic [ref=e59]:
              - generic [ref=e60]: 您支付
              - generic [ref=e61]:
                - textbox "您支付" [ref=e62]: "1000"
                - generic [ref=e63]: USDT
              - paragraph [ref=e64]: 最低 20 · 最高 5,000 USDT
            - generic [ref=e65]:
              - paragraph [ref=e66]: 您将收到（预估）
              - paragraph [ref=e67]:
                - generic [ref=e68]:
                  - generic [ref=e69]: Rp16,137,000
                  - generic [aria-hidden] [ref=e70]:
                    - generic [ref=e71]: R
                    - generic [ref=e72]: p
                    - generic [ref=e73]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e74]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e75]: ","
                    - generic [ref=e76]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e77]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e78]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e79]: ","
                    - generic [ref=e80]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e81]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e82]: 0 1 2 3 4 5 6 7 8 9
                - generic [ref=e83]: IDR
              - list [ref=e89]:
                - listitem [ref=e90]:
                  - generic [ref=e92]: 预估到账
                  - generic [ref=e93]: 97.8%
                - listitem [ref=e94]:
                  - generic [ref=e96]: 服务费
                  - generic [ref=e97]: 2.0%
                - listitem [ref=e98]:
                  - generic [ref=e100]: 网络费
                  - generic [ref=e101]: 0.2%
            - generic [ref=e102]:
              - paragraph [ref=e103]: 尚未开放下单，当前数字仅供预览。
              - link "查看后续步骤" [ref=e104] [cursor=pointer]:
                - /url: "#route"
            - generic [ref=e105]:
              - generic [ref=e106]:
                - generic [ref=e107]:
                  - generic [ref=e108]: 网络
                  - combobox "网络" [ref=e110] [cursor=pointer]:
                    - option "TRON (TRC-20)" [selected]
                    - option "BNB Smart Chain (BEP-20)"
                  - paragraph [ref=e111]: 您发送 USDT 所用的区块链。请选择与钱包一致的网络。
                - link "第一次用 USDT？5 分钟读懂" [ref=e112] [cursor=pointer]:
                  - /url: /zh/guide
              - generic [ref=e113]:
                - paragraph [ref=e114]: 收款方式
                - radiogroup "收款方式" [ref=e115]:
                  - radio "现金配送" [checked] [ref=e116]
                  - radio "银行转账" [ref=e118]
                  - radio "电子钱包" [ref=e119]
            - generic [ref=e120]:
              - paragraph [ref=e121]: 配送区域
              - radiogroup "配送区域" [ref=e122]:
                - radio "库塔 Rp50,000" [checked] [ref=e123]:
                  - generic [ref=e128]:
                    - generic [ref=e129]: 库塔
                    - generic [ref=e130]: Rp50,000
                - radio "登巴萨 Rp60,000" [ref=e131]:
                  - generic [ref=e135]:
                    - generic [ref=e136]: 登巴萨
                    - generic [ref=e137]: Rp60,000
      - generic [ref=e139]:
        - generic [ref=e140]:
          - paragraph [aria-hidden] [ref=e141]: "01"
          - heading "确认 之前， 所有 费用 一目了然" [level=2] [ref=e142]:
            - generic [ref=e143]: 确认
            - generic [ref=e145]: 之前，
            - generic [ref=e147]: 所有
            - generic [ref=e149]: 费用
            - generic [ref=e151]: 一目了然
          - paragraph [ref=e153]: 现金送达需另付配送费，金额因区域而异。
          - generic [ref=e154]:
            - generic [ref=e155]: 演示汇率，非实时
            - paragraph [ref=e157]: 服务费从折算金额中扣除。 各收款方式是否可用可能有所变化。
            - paragraph [ref=e158]: 此汇率仅为预览用的占位数值。实时市场汇率将在后续版本接入。
        - generic [ref=e159]:
          - heading "明细" [level=3] [ref=e160]
          - generic [ref=e161]:
            - generic [ref=e162]:
              - term [ref=e163]:
                - text: USDT/IDR 汇率
                - generic [ref=e164]: 1 USDT
              - definition [ref=e165]: Rp16,500
            - generic [ref=e166]:
              - term [ref=e167]:
                - text: 折算金额
                - generic [ref=e168]: 1,000 USDT × Rp16,500
              - definition [ref=e169]: Rp16,500,000
            - generic [ref=e170]:
              - term [ref=e171]: 服务费 (2%)
              - definition [ref=e172]: −Rp330,000
            - generic [ref=e173]:
              - term [ref=e174]:
                - text: 网络费 (TRC-20)
                - generic [ref=e175]: 2 USDT
              - definition [ref=e176]: −Rp33,000
            - generic [ref=e178]:
              - term [ref=e179]: 预估到账
              - definition [ref=e180]: Rp16,137,000
            - generic [ref=e181]:
              - term [ref=e182]:
                - text: 配送费 (库塔)
                - generic [ref=e183]: 与到账金额分开收取。
              - definition [ref=e184]: Rp50,000
      - generic [ref=e186]:
        - generic [ref=e187]:
          - paragraph [aria-hidden] [ref=e188]: "02"
          - generic [ref=e189]:
            - heading "使用 流程" [level=2] [ref=e190]:
              - generic [ref=e191]: 使用
              - generic [ref=e193]: 流程
            - paragraph [ref=e195]: 四步完成：从钱包里的 USDT 到手中的印尼盾。
        - list [ref=e197]:
          - listitem [ref=e198]:
            - generic [aria-hidden] [ref=e199]: "01"
            - heading "输入 USDT 金额" [level=3] [ref=e200]
            - paragraph [ref=e201]: 告诉我们兑换数量，并选择收款方式。
          - listitem [ref=e202]:
            - generic [aria-hidden] [ref=e203]: "02"
            - heading "核对汇率与费用" [level=3] [ref=e204]
            - paragraph [ref=e205]: 确认之前，汇率、服务费、网络费和配送费会逐项列出。
          - listitem [ref=e206]:
            - generic [aria-hidden] [ref=e207]: "03"
            - heading "通过所选网络发送 USDT" [level=3] [ref=e208]
            - paragraph [ref=e209]: 使用订单中显示的钱包地址和网络。网络必须完全一致。
          - listitem [ref=e210]:
            - generic [aria-hidden] [ref=e211]: "04"
            - heading "收取印尼盾" [level=3] [ref=e212]
            - paragraph [ref=e213]: 款项核实后，我们通过现金配送、银行转账或电子钱包付款。
      - generic [ref=e215]:
        - paragraph [aria-hidden] [ref=e216]: "03"
        - generic [ref=e217]:
          - heading "巴 厘 岛 现金 配送 区域" [level=2] [ref=e218]:
            - generic [ref=e219]: 巴
            - generic [ref=e221]: 厘
            - generic [ref=e223]: 岛
            - generic [ref=e225]: 现金
            - generic [ref=e227]: 配送
            - generic [ref=e229]: 区域
          - paragraph [ref=e231]: 计划覆盖区域。目前尚未开放下单。
        - generic [ref=e233]:
          - article [ref=e235]:
            - heading "库塔" [level=3] [ref=e237]
            - paragraph [ref=e245]: 靠近机场的热闹海滩，商店和夜生活丰富。
            - generic [ref=e246]:
              - generic [ref=e247]:
                - term [ref=e248]: 预估配送费
                - definition [ref=e249]: Rp50,000
              - generic [ref=e250]:
                - term [ref=e251]: 预估时间
                - definition [ref=e252]: 2–4 小时
            - generic [ref=e253]:
              - generic [ref=e254]: 计划开通
              - button "选择此区域" [pressed] [ref=e256]
          - article [ref=e258]:
            - heading "登巴萨" [level=3] [ref=e260]
            - paragraph [ref=e268]: 巴厘岛首府，有本地市场和日常城市生活。
            - generic [ref=e269]:
              - generic [ref=e270]:
                - term [ref=e271]: 预估配送费
                - definition [ref=e272]: Rp60,000
              - generic [ref=e273]:
                - term [ref=e274]: 预估时间
                - definition [ref=e275]: 2–4 小时
            - generic [ref=e276]:
              - generic [ref=e277]: 计划开通
              - button "选择此区域" [ref=e279]
        - paragraph [ref=e280]: 以上数值仅供示意。费用、时间和可用性由运营方设定，可能随时变更而不另行通知。配送时间为预估，并非保证。
      - generic [ref=e282]:
        - generic [ref=e283]:
          - paragraph [aria-hidden] [ref=e284]: "04"
          - heading "常见 问题" [level=2] [ref=e285]:
            - generic [ref=e286]: 常见
            - generic [ref=e288]: 问题
          - paragraph [ref=e290]: 旅客最常问的问题，简明解答。
          - link "第一次用 USDT？5 分钟读懂" [ref=e291] [cursor=pointer]:
            - /url: /zh/guide
        - generic [ref=e292]:
          - group [ref=e293]:
            - generic "什么是 USDT？" [ref=e294] [cursor=pointer]
          - group [ref=e297]:
            - generic "支持哪些区块链网络？" [ref=e298] [cursor=pointer]
          - group [ref=e301]:
            - generic "发错网络会怎样？" [ref=e302] [cursor=pointer]
          - group [ref=e305]:
            - generic "什么是 Gas 费？" [ref=e306] [cursor=pointer]
          - group [ref=e309]:
            - generic "没有印尼银行账户可以兑换吗？" [ref=e310] [cursor=pointer]
          - group [ref=e313]:
            - generic "兑换需要多长时间？" [ref=e314] [cursor=pointer]
      - generic [ref=e318]:
        - heading "想看看 您 的 数字 吗？" [level=2] [ref=e319]:
          - generic [ref=e320]: 想看看
          - generic [ref=e322]: 您
          - generic [ref=e324]: 的
          - generic [ref=e326]: 数字
          - generic [ref=e328]: 吗？
        - paragraph [ref=e330]: 用计算器预览兑换结果，所有费用一目了然。
        - generic [ref=e331]:
          - link "试用计算器" [ref=e333] [cursor=pointer]:
            - /url: "#calculator"
          - link "第一次使用 USDT？先看新手指南" [ref=e334] [cursor=pointer]:
            - /url: /zh/guide
  - contentinfo [ref=e335]:
    - generic [ref=e337]:
      - paragraph [ref=e338]: 为印尼旅客提供 USDT 兑印尼盾服务。
      - navigation "浏览" [ref=e339]:
        - heading "浏览" [level=2] [ref=e340]
        - list [ref=e341]:
          - listitem [ref=e342]:
            - link "新手指南" [ref=e343] [cursor=pointer]:
              - /url: /zh/guide
          - listitem [ref=e344]:
            - link "查询订单" [ref=e345] [cursor=pointer]:
              - /url: /zh/track
      - navigation "法律信息" [ref=e346]:
        - heading "法律信息" [level=2] [ref=e347]
        - list [ref=e348]:
          - listitem [ref=e349]:
            - link "服务条款" [ref=e350] [cursor=pointer]:
              - /url: /zh/terms
          - listitem [ref=e351]:
            - link "隐私政策" [ref=e352] [cursor=pointer]:
              - /url: /zh/privacy
          - listitem [ref=e353]:
            - link "风险披露" [ref=e354] [cursor=pointer]:
              - /url: /zh/risk-disclosure
    - generic [ref=e355]:
      - paragraph [ref=e356]: LocaX 仍在开发中，尚未接受订单。加密资产价格波动大，存在风险。本网站内容不构成任何财务建议。
      - paragraph [ref=e357]: © 2026 LocaX。保留所有权利。
    - generic [aria-hidden] [ref=e358]:
      - generic [ref=e359]: L
      - generic [ref=e361]: o
      - generic [ref=e363]: c
      - generic [ref=e365]: a
      - generic [ref=e367]: X
  - button "Open Next.js Dev Tools" [ref=e374] [cursor=pointer]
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