# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: site.spec.ts >> ja/risk-disclosure loads, has one h1, no overflow, no console errors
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
  - link "本文へ移動" [ref=e2] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=e3]:
    - navigation "Main" [ref=e6]:
      - link "LocaX ホーム" [ref=e8] [cursor=pointer]:
        - /url: /ja
        - generic [ref=e9]: LocaX
      - list [ref=e17]:
        - listitem [ref=e18]:
          - link "ご利用の流れ" [ref=e19] [cursor=pointer]:
            - /url: /ja#route
        - listitem [ref=e21]:
          - link "ガイド" [ref=e22] [cursor=pointer]:
            - /url: /ja/guide
        - listitem [ref=e24]:
          - link "注文を追跡" [ref=e25] [cursor=pointer]:
            - /url: /ja/track
        - listitem [ref=e27]:
          - link "よくある質問" [ref=e28] [cursor=pointer]:
            - /url: /ja#faq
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
            - generic [ref=e37]: 中
          - link "日本語" [ref=e38] [cursor=pointer]:
            - /url: /ja/risk-disclosure
            - generic [ref=e40]: 日
        - link "試算する" [ref=e42] [cursor=pointer]:
          - /url: /ja#calculator
  - main [ref=e45]:
    - generic [ref=e47]:
      - generic [ref=e48]:
        - heading "リスク 開示" [level=1] [ref=e49]:
          - generic [ref=e50]: リスク
          - generic [ref=e52]: 開示
        - paragraph [ref=e54]: ひな形の文章です。有資格の法律専門家による確認前であり、最終版ではありません。
      - generic [ref=e56]:
        - navigation "リスク開示" [ref=e58]:
          - list [ref=e59]:
            - listitem [ref=e60]:
              - link "市場リスク" [ref=e62] [cursor=pointer]:
                - /url: "#s0"
            - listitem [ref=e63]:
              - link "ネットワークリスク" [ref=e64] [cursor=pointer]:
                - /url: "#s1"
            - listitem [ref=e65]:
              - link "見積もりリスク" [ref=e66] [cursor=pointer]:
                - /url: "#s2"
            - listitem [ref=e67]:
              - link "サービスリスク" [ref=e68] [cursor=pointer]:
                - /url: "#s3"
            - listitem [ref=e69]:
              - link "配達リスク" [ref=e70] [cursor=pointer]:
                - /url: "#s4"
            - listitem [ref=e71]:
              - link "規制リスク" [ref=e72] [cursor=pointer]:
                - /url: "#s5"
            - listitem [ref=e73]:
              - link "助言ではありません" [ref=e74] [cursor=pointer]:
                - /url: "#s6"
        - generic [ref=e75]:
          - region "市場リスク" [ref=e76]:
            - heading "市場リスク" [level=2] [ref=e77]
            - paragraph [ref=e78]: 暗号資産の価格とUSDT/IDRレートは急変することがあります。USDTが1米ドルから乖離して取引される可能性があります。
          - region "ネットワークリスク" [ref=e79]:
            - heading "ネットワークリスク" [level=2] [ref=e80]
            - paragraph [ref=e81]: ブロックチェーンの送金は原則として取り消せません。誤ったネットワークやアドレスへの送金は、恒久的な損失につながることがあります。
          - region "見積もりリスク" [ref=e82]:
            - heading "見積もりリスク" [level=2] [ref=e83]
            - paragraph [ref=e84]: 見積もりの有効期間は限られています。遅れた入金は再見積もりや審査の対象になることがあります。
          - region "サービスリスク" [ref=e85]:
            - heading "サービスリスク" [level=2] [ref=e86]
            - paragraph [ref=e87]: 市場データが利用できない場合などに、サービスを停止または制限することがあります。配達時間は目安です。
          - region "配達リスク" [ref=e88]:
            - heading "配達リスク" [level=2] [ref=e89]
            - paragraph [ref=e90]: 現金配達は配達員と現地の状況に左右され、遅延や利用不可となる場合があります。
          - region "規制リスク" [ref=e91]:
            - heading "規制リスク" [level=2] [ref=e92]
            - paragraph [ref=e93]: インドネシアの暗号資産に関する規則は変わる可能性があり、本サービスに影響することがあります。
          - region "助言ではありません" [ref=e94]:
            - heading "助言ではありません" [level=2] [ref=e95]
            - paragraph [ref=e96]: LocaXは交換サービスです。本サイトはUSDTをインドネシアでの商品・サービスの支払手段として提示するものではありません。金融・法律・税務の助言ではありません。
  - contentinfo [ref=e97]:
    - generic [ref=e99]:
      - paragraph [ref=e100]: インドネシアの旅行者向けUSDT・ルピア交換。
      - navigation "サイト" [ref=e101]:
        - heading "サイト" [level=2] [ref=e102]
        - list [ref=e103]:
          - listitem [ref=e104]:
            - link "ガイド" [ref=e105] [cursor=pointer]:
              - /url: /ja/guide
          - listitem [ref=e106]:
            - link "注文を追跡" [ref=e107] [cursor=pointer]:
              - /url: /ja/track
      - navigation "法的情報" [ref=e108]:
        - heading "法的情報" [level=2] [ref=e109]
        - list [ref=e110]:
          - listitem [ref=e111]:
            - link "利用規約" [ref=e112] [cursor=pointer]:
              - /url: /ja/terms
          - listitem [ref=e113]:
            - link "プライバシーポリシー" [ref=e114] [cursor=pointer]:
              - /url: /ja/privacy
          - listitem [ref=e115]:
            - link "リスク開示" [ref=e116] [cursor=pointer]:
              - /url: /ja/risk-disclosure
    - generic [ref=e117]:
      - paragraph [ref=e118]: LocaXは開発中で、まだ注文を受け付けていません。暗号資産は価格変動が大きく、リスクを伴います。本サイトの内容は金融アドバイスではありません。
      - paragraph [ref=e119]: © 2026 LocaX. All rights reserved.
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