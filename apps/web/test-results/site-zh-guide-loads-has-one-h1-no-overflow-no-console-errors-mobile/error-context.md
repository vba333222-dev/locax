# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: site.spec.ts >> zh/guide loads, has one h1, no overflow, no console errors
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
        - paragraph [ref=e23]: 约 5 分钟
        - heading "第一次 兑换， 一步 一步 来" [level=1] [ref=e24]:
          - generic [ref=e25]: 第一次
          - generic [ref=e27]: 兑换，
          - generic [ref=e29]: 一步
          - generic [ref=e31]: 一步
          - generic [ref=e33]: 来
        - paragraph [ref=e35]: 从没发送过 USDT？五分钟读完，了解两个无法挽回的错误。
      - generic [ref=e37]:
        - link "01 / 06 需要准备 1" [ref=e38] [cursor=pointer]:
          - /url: "#need"
          - generic [ref=e39]: 01 / 06
          - generic [ref=e40]: 需要准备
          - progressbar "阅读进度"
        - generic [ref=e41]:
          - region "需要准备" [ref=e42]:
            - paragraph [aria-hidden] [ref=e43]: "01"
            - heading "需要 准备" [level=2] [ref=e44]:
              - generic [ref=e45]: 需要
              - generic [ref=e47]: 准备
            - list [ref=e50]:
              - listitem [ref=e51]:
                - heading "有 USDT 的钱包" [level=3] [ref=e56]
                - paragraph [ref=e57]: 任何能发送 USDT 的钱包或交易所 App，例如 Trust Wallet、币安或 OKX。
              - listitem [ref=e58]:
                - heading "大约十分钟" [level=3] [ref=e63]
                - paragraph [ref=e64]: 确认报价、发送，再等几分钟网络确认。
              - listitem [ref=e65]:
                - heading "您的住处" [level=3] [ref=e70]
                - paragraph [ref=e71]: 现金需要库塔或登巴萨的地址；银行或电子钱包需要账户信息。
          - region "USDT 在网络上传输" [ref=e72]:
            - paragraph [aria-hidden] [ref=e73]: "02"
            - heading "USDT 在 网络 上 传输" [level=2] [ref=e74]:
              - generic [ref=e75]: USDT
              - generic [ref=e77]: 在
              - generic [ref=e79]: 网络
              - generic [ref=e81]: 上
              - generic [ref=e83]: 传输
            - generic [ref=e85]:
              - paragraph [ref=e86]: 同样的 USDT 可以走不同的网络，就像包裹走不同的路。您的钱包和 LocaX 地址必须在同一条路上。试试看：
              - generic [ref=e87]:
                - generic [ref=e88]:
                  - generic [ref=e89]:
                    - paragraph [ref=e90]: 您的钱包发送网络
                    - radiogroup "您的钱包发送网络" [ref=e91]:
                      - radio "TRON (TRC-20)" [checked] [ref=e92]:
                        - text: TRON
                        - generic [ref=e94]: (TRC-20)
                      - radio "BNB Smart Chain (BEP-20)" [ref=e95]:
                        - text: BNB Smart Chain
                        - generic [ref=e96]: (BEP-20)
                      - radio "Ethereum (ERC-20)" [ref=e97]:
                        - text: Ethereum
                        - generic [ref=e98]: (ERC-20)
                  - generic [ref=e99]:
                    - paragraph [ref=e100]: LocaX 地址所在网络
                    - radiogroup "LocaX 地址所在网络" [ref=e101]:
                      - radio "TRON (TRC-20)" [checked] [ref=e102]:
                        - text: TRON
                        - generic [ref=e104]: (TRC-20)
                      - radio "BNB Smart Chain (BEP-20)" [ref=e105]:
                        - text: BNB Smart Chain
                        - generic [ref=e106]: (BEP-20)
                - generic [aria-hidden] [ref=e107]:
                  - generic [ref=e108]: W
                  - generic [ref=e110]: LX
                - status [ref=e111]:
                  - generic [ref=e115]: 网络相同，USDT 会到账。
                - paragraph [ref=e116]: 订单页面在地址旁标明了网络。在钱包里选择完全相同的那个。
          - region "每次都核对地址" [ref=e117]:
            - paragraph [aria-hidden] [ref=e118]: "03"
            - heading "每次 都 核对 地址" [level=2] [ref=e119]:
              - generic [ref=e120]: 每次
              - generic [ref=e122]: 都
              - generic [ref=e124]: 核对
              - generic [ref=e126]: 地址
            - generic [ref=e128]:
              - paragraph [ref=e129]: 有些恶意软件会把您复制的地址换成相似的地址。发送前请核对开头、中间和结尾。
              - generic [ref=e130]:
                - generic [ref=e131]:
                  - generic [ref=e132]:
                    - paragraph [ref=e133]:
                      - generic [ref=e134]: 订单页面上的地址
                      - generic [ref=e135]: 示例，请勿转账
                    - paragraph [aria-hidden] [ref=e136]: TQ7nExampLeLocaXAddrDoNotSendXy4Ws
                  - generic [ref=e137]:
                    - paragraph [ref=e138]:
                      - generic [ref=e139]: 您粘贴的地址
                      - generic [ref=e140]: 示例，请勿转账
                    - paragraph [aria-hidden] [ref=e141]: TQ7nExampLeLocaXAbdrDoNotSendXy4Ws
                - button "对比" [ref=e142]
                - status [ref=e143]
          - region "发送显示的金额" [ref=e144]:
            - paragraph [aria-hidden] [ref=e145]: "04"
            - heading "发送 显示 的 金额" [level=2] [ref=e146]:
              - generic [ref=e147]: 发送
              - generic [ref=e149]: 显示
              - generic [ref=e151]: 的
              - generic [ref=e153]: 金额
            - generic [ref=e160]:
              - paragraph [ref=e161]: 在计时结束前，准确发送订单要求的 USDT 数量。
              - paragraph [ref=e162]: 报价只在限定时间内有效。超时后请新建订单，不要再发送。
              - paragraph [ref=e163]: 钱包会另外加收网络手续费，由您支付给网络。
          - region "接下来" [ref=e164]:
            - paragraph [aria-hidden] [ref=e165]: "05"
            - heading "接 下来" [level=2] [ref=e166]:
              - generic [ref=e167]: 接
              - generic [ref=e169]: 下来
            - generic [ref=e171]:
              - paragraph [ref=e172]: 每笔存款都由人工核对，然后付款。不会发邮件或消息：订单页面会自动更新。
              - list [ref=e173]:
                - listitem [ref=e175]:
                  - generic [aria-hidden] [ref=e176]: "1"
                  - paragraph [ref=e177]: 我们看到您的存款
                - listitem [ref=e178]:
                  - generic [aria-hidden] [ref=e179]: "2"
                  - paragraph [ref=e180]: 核对存款和您的信息
                - listitem [ref=e181]:
                  - generic [aria-hidden] [ref=e182]: "3"
                  - paragraph [ref=e183]: 支付印尼盾
              - link "查询订单 →" [ref=e184] [cursor=pointer]:
                - /url: /zh/track
          - region "注意安全" [ref=e185]:
            - paragraph [aria-hidden] [ref=e186]: "06"
            - heading "注意 安全" [level=2] [ref=e187]:
              - generic [ref=e188]: 注意
              - generic [ref=e190]: 安全
            - list [ref=e193]:
              - listitem [ref=e194]:
                - heading "我们不会主动联系您" [level=3] [ref=e200]
                - paragraph [ref=e201]: LocaX 不会有人主动发给您新地址或更优惠的价格。
              - listitem [ref=e202]:
                - heading "绝不透露助记词" [level=3] [ref=e207]
                - paragraph [ref=e208]: 给您付印尼盾不需要它。任何索要的人都想拿走您的钱。
              - listitem [ref=e209]:
                - heading "只认您自己的订单页面" [level=3] [ref=e214]
                - paragraph [ref=e215]: 只向您在本网站创建的订单上显示的地址发送。
      - generic [ref=e217]:
        - heading "准备 好了？ 看看 能 收到 多少" [level=2] [ref=e218]:
          - generic [ref=e219]: 准备
          - generic [ref=e221]: 好了？
          - generic [ref=e223]: 看看
          - generic [ref=e225]: 能
          - generic [ref=e227]: 收到
          - generic [ref=e229]: 多少
        - paragraph [ref=e231]: 计算器在您做出任何决定之前列出所有费用。
        - generic [ref=e232]:
          - link "试用计算器" [ref=e234] [cursor=pointer]:
            - /url: /zh#calculator
          - link "查询订单" [ref=e235] [cursor=pointer]:
            - /url: /zh/track
  - contentinfo [ref=e236]:
    - generic [ref=e238]:
      - paragraph [ref=e239]: 为印尼旅客提供 USDT 兑印尼盾服务。
      - navigation "浏览" [ref=e240]:
        - heading "浏览" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - link "新手指南" [ref=e244] [cursor=pointer]:
              - /url: /zh/guide
          - listitem [ref=e245]:
            - link "查询订单" [ref=e246] [cursor=pointer]:
              - /url: /zh/track
      - navigation "法律信息" [ref=e247]:
        - heading "法律信息" [level=2] [ref=e248]
        - list [ref=e249]:
          - listitem [ref=e250]:
            - link "服务条款" [ref=e251] [cursor=pointer]:
              - /url: /zh/terms
          - listitem [ref=e252]:
            - link "隐私政策" [ref=e253] [cursor=pointer]:
              - /url: /zh/privacy
          - listitem [ref=e254]:
            - link "风险披露" [ref=e255] [cursor=pointer]:
              - /url: /zh/risk-disclosure
    - generic [ref=e256]:
      - paragraph [ref=e257]: LocaX 仍在开发中，尚未接受订单。加密资产价格波动大，存在风险。本网站内容不构成任何财务建议。
      - paragraph [ref=e258]: © 2026 LocaX。保留所有权利。
    - generic [aria-hidden] [ref=e259]:
      - generic [ref=e260]: L
      - generic [ref=e262]: o
      - generic [ref=e264]: c
      - generic [ref=e266]: a
      - generic [ref=e268]: X
  - button "Open Next.js Dev Tools" [ref=e275] [cursor=pointer]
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