# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: site.spec.ts >> ja/ loads, has one h1, no overflow, no console errors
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
      - button "メニューを開く" [ref=e17]
  - main [ref=e19]:
    - generic [ref=e20]:
      - generic [ref=e22]:
        - generic [ref=e23]:
          - heading "USDT を ルピア に。 現金 を クタ と デンパサール へ。" [level=1] [ref=e24]:
            - generic [ref=e25]:
              - generic [ref=e26]: USDT
              - generic [ref=e28]: を
              - generic [ref=e30]: ルピア
              - generic [ref=e32]: に。
            - generic [ref=e34]:
              - generic [ref=e35]: 現金
              - generic [ref=e37]: を
              - generic [ref=e39]: クタ
              - generic [ref=e41]: と
              - generic [ref=e43]: デンパサール
              - generic [ref=e45]: へ。
          - paragraph [ref=e47]: 旅行者向けの明瞭なUSDT・ルピア交換。バリ島の一部エリアでは、滞在先へ現金をお届けします。
        - region "交換シミュレーター" [ref=e49]:
          - generic [ref=e50]:
            - heading "交換シミュレーター" [level=2] [ref=e51]
            - generic [ref=e52]: デモレート（実勢ではありません）
          - generic [ref=e54]:
            - generic [ref=e55]:
              - generic [ref=e56]: 送る金額
              - generic [ref=e57]:
                - textbox "送る金額" [ref=e58]: "1000"
                - generic [ref=e59]: USDT
              - paragraph [ref=e60]: 最低 20 · 最高 5,000 USDT
            - generic [ref=e61]:
              - paragraph [ref=e62]: 受取額（目安）
              - paragraph [ref=e63]:
                - generic [ref=e64]:
                  - generic [ref=e65]: Rp16,137,000
                  - generic [aria-hidden] [ref=e66]:
                    - generic [ref=e67]: R
                    - generic [ref=e68]: p
                    - generic [ref=e69]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e70]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e71]: ","
                    - generic [ref=e72]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e73]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e74]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e75]: ","
                    - generic [ref=e76]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e77]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e78]: 0 1 2 3 4 5 6 7 8 9
                - generic [ref=e79]: IDR
              - list [ref=e85]:
                - listitem [ref=e86]:
                  - generic [ref=e88]: 受取見込額
                  - generic [ref=e89]: 97.8%
                - listitem [ref=e90]:
                  - generic [ref=e92]: サービス手数料
                  - generic [ref=e93]: 2.0%
                - listitem [ref=e94]:
                  - generic [ref=e96]: ネットワーク手数料
                  - generic [ref=e97]: 0.2%
            - generic [ref=e98]:
              - paragraph [ref=e99]: 注文受付はまだ開始していません。金額はプレビューです。
              - link "この後の流れを見る" [ref=e100] [cursor=pointer]:
                - /url: "#route"
            - generic [ref=e101]:
              - generic [ref=e102]:
                - generic [ref=e103]:
                  - generic [ref=e104]: ネットワーク
                  - combobox "ネットワーク" [ref=e106] [cursor=pointer]:
                    - option "TRON (TRC-20)" [selected]
                    - option "BNB Smart Chain (BEP-20)"
                  - paragraph [ref=e107]: USDTを送るブロックチェーンです。お使いのウォレットと同じものを選んでください。
                - link "USDTは初めて？5分ガイド" [ref=e108] [cursor=pointer]:
                  - /url: /ja/guide
              - generic [ref=e109]:
                - paragraph [ref=e110]: 受取方法
                - radiogroup "受取方法" [ref=e111]:
                  - radio "現金配達" [checked] [ref=e112]
                  - radio "銀行振込" [ref=e114]
                  - radio "電子ウォレット" [ref=e115]
            - generic [ref=e116]:
              - paragraph [ref=e117]: 配達エリア
              - radiogroup "配達エリア" [ref=e118]:
                - radio "クタ Rp50,000" [checked] [ref=e119]:
                  - generic [ref=e124]:
                    - generic [ref=e125]: クタ
                    - generic [ref=e126]: Rp50,000
                - radio "デンパサール Rp60,000" [ref=e127]:
                  - generic [ref=e131]:
                    - generic [ref=e132]: デンパサール
                    - generic [ref=e133]: Rp60,000
      - generic [ref=e135]:
        - generic [ref=e136]:
          - paragraph [aria-hidden] [ref=e137]: "01"
          - heading "同意 する 前 に、 すべて の 手数料 を 表示" [level=2] [ref=e138]:
            - generic [ref=e139]: 同意
            - generic [ref=e141]: する
            - generic [ref=e143]: 前
            - generic [ref=e145]: に、
            - generic [ref=e147]: すべて
            - generic [ref=e149]: の
            - generic [ref=e151]: 手数料
            - generic [ref=e153]: を
            - generic [ref=e155]: 表示
          - paragraph [ref=e157]: 現金配達には、エリアに応じた配達料がかかります。
          - generic [ref=e158]:
            - generic [ref=e159]: デモレート（実勢ではありません）
            - paragraph [ref=e161]: サービス手数料は換算額から差し引かれます。 利用できる受取方法は変わることがあります。
            - paragraph [ref=e162]: このレートはプレビュー用の仮の値です。実際の市場レートは今後のリリースで接続します。
        - generic [ref=e163]:
          - heading "内訳" [level=3] [ref=e164]
          - generic [ref=e165]:
            - generic [ref=e166]:
              - term [ref=e167]:
                - text: USDT/IDRレート
                - generic [ref=e168]: 1 USDT
              - definition [ref=e169]: Rp16,500
            - generic [ref=e170]:
              - term [ref=e171]:
                - text: 換算額
                - generic [ref=e172]: 1,000 USDT × Rp16,500
              - definition [ref=e173]: Rp16,500,000
            - generic [ref=e174]:
              - term [ref=e175]: サービス手数料 (2%)
              - definition [ref=e176]: −Rp330,000
            - generic [ref=e177]:
              - term [ref=e178]:
                - text: ネットワーク手数料 (TRC-20)
                - generic [ref=e179]: 2 USDT
              - definition [ref=e180]: −Rp33,000
            - generic [ref=e182]:
              - term [ref=e183]: 受取見込額
              - definition [ref=e184]: Rp16,137,000
            - generic [ref=e185]:
              - term [ref=e186]:
                - text: 配達料 (クタ)
                - generic [ref=e187]: 受取額とは別にお支払いいただきます。
              - definition [ref=e188]: Rp50,000
      - generic [ref=e190]:
        - generic [ref=e191]:
          - paragraph [aria-hidden] [ref=e192]: "02"
          - generic [ref=e193]:
            - heading "ご利用 の 流れ" [level=2] [ref=e194]:
              - generic [ref=e195]: ご利用
              - generic [ref=e197]: の
              - generic [ref=e199]: 流れ
            - paragraph [ref=e201]: ウォレットのUSDTが手元のルピアになるまで、4ステップです。
        - list [ref=e203]:
          - listitem [ref=e204]:
            - generic [aria-hidden] [ref=e205]: "01"
            - heading "USDTの金額を入力" [level=3] [ref=e206]
            - paragraph [ref=e207]: 交換したい額と受取方法を選びます。
          - listitem [ref=e208]:
            - generic [aria-hidden] [ref=e209]: "02"
            - heading "レートと手数料を確認" [level=3] [ref=e210]
            - paragraph [ref=e211]: 確定前に、レート・サービス手数料・ネットワーク手数料・配達料が別々の行で表示されます。
          - listitem [ref=e212]:
            - generic [aria-hidden] [ref=e213]: "03"
            - heading "選んだネットワークでUSDTを送金" [level=3] [ref=e214]
            - paragraph [ref=e215]: 注文に表示されたウォレットアドレスとネットワークを使います。ネットワークは完全に一致させてください。
          - listitem [ref=e216]:
            - generic [aria-hidden] [ref=e217]: "04"
            - heading "ルピアを受け取る" [level=3] [ref=e218]
            - paragraph [ref=e219]: 入金を確認した後、現金配達・銀行振込・電子ウォレットでお支払いします。
      - generic [ref=e221]:
        - paragraph [aria-hidden] [ref=e222]: "03"
        - generic [ref=e223]:
          - heading "バリ島 の 現金 配達 エリア" [level=2] [ref=e224]:
            - generic [ref=e225]: バリ島
            - generic [ref=e227]: の
            - generic [ref=e229]: 現金
            - generic [ref=e231]: 配達
            - generic [ref=e233]: エリア
          - paragraph [ref=e235]: 予定エリアです。注文はまだ受け付けていません。
        - generic [ref=e237]:
          - article [ref=e239]:
            - heading "クタ" [level=3] [ref=e241]
            - paragraph [ref=e249]: 空港に近いにぎやかなビーチ。ショップやナイトライフが豊富です。
            - generic [ref=e250]:
              - generic [ref=e251]:
                - term [ref=e252]: 配達料の目安
                - definition [ref=e253]: Rp50,000
              - generic [ref=e254]:
                - term [ref=e255]: 所要時間の目安
                - definition [ref=e256]: 2〜4時間
            - generic [ref=e257]:
              - generic [ref=e258]: 予定エリア
              - button "このエリアを選ぶ" [pressed] [ref=e260]
          - article [ref=e262]:
            - heading "デンパサール" [level=3] [ref=e264]
            - paragraph [ref=e272]: バリの州都。地元の市場と日常の街の暮らしがあります。
            - generic [ref=e273]:
              - generic [ref=e274]:
                - term [ref=e275]: 配達料の目安
                - definition [ref=e276]: Rp60,000
              - generic [ref=e277]:
                - term [ref=e278]: 所要時間の目安
                - definition [ref=e279]: 2〜4時間
            - generic [ref=e280]:
              - generic [ref=e281]: 予定エリア
              - button "このエリアを選ぶ" [ref=e283]
        - paragraph [ref=e284]: 参考値です。料金・所要時間・対応状況は運営者が定め、予告なく変更される場合があります。配達時間は目安であり、保証ではありません。
      - generic [ref=e286]:
        - generic [ref=e287]:
          - paragraph [aria-hidden] [ref=e288]: "04"
          - heading "よく ある 質問" [level=2] [ref=e289]:
            - generic [ref=e290]: よく
            - generic [ref=e292]: ある
            - generic [ref=e294]: 質問
          - paragraph [ref=e296]: 旅行者からよく寄せられる質問に簡潔にお答えします。
          - link "USDTは初めて？5分ガイド" [ref=e297] [cursor=pointer]:
            - /url: /ja/guide
        - generic [ref=e298]:
          - group [ref=e299]:
            - generic "USDTとは何ですか？" [ref=e300] [cursor=pointer]
          - group [ref=e303]:
            - generic "どのブロックチェーンに対応していますか？" [ref=e304] [cursor=pointer]
          - group [ref=e307]:
            - generic "違うネットワークでUSDTを送るとどうなりますか？" [ref=e308] [cursor=pointer]
          - group [ref=e311]:
            - generic "ガス代とは？" [ref=e312] [cursor=pointer]
          - group [ref=e315]:
            - generic "インドネシアの銀行口座がなくても交換できますか？" [ref=e316] [cursor=pointer]
          - group [ref=e319]:
            - generic "交換にはどのくらい時間がかかりますか？" [ref=e320] [cursor=pointer]
      - generic [ref=e324]:
        - heading "受取 額 を 確認 しま せん か？" [level=2] [ref=e325]:
          - generic [ref=e326]: 受取
          - generic [ref=e328]: 額
          - generic [ref=e330]: を
          - generic [ref=e332]: 確認
          - generic [ref=e334]: しま
          - generic [ref=e336]: せん
          - generic [ref=e338]: か？
        - paragraph [ref=e340]: シミュレーターで、すべての手数料を含めた交換内容を確認できます。
        - generic [ref=e341]:
          - link "試算する" [ref=e343] [cursor=pointer]:
            - /url: "#calculator"
          - link "USDTは初めて？ガイドを読む" [ref=e344] [cursor=pointer]:
            - /url: /ja/guide
  - contentinfo [ref=e345]:
    - generic [ref=e347]:
      - paragraph [ref=e348]: インドネシアの旅行者向けUSDT・ルピア交換。
      - navigation "サイト" [ref=e349]:
        - heading "サイト" [level=2] [ref=e350]
        - list [ref=e351]:
          - listitem [ref=e352]:
            - link "ガイド" [ref=e353] [cursor=pointer]:
              - /url: /ja/guide
          - listitem [ref=e354]:
            - link "注文を追跡" [ref=e355] [cursor=pointer]:
              - /url: /ja/track
      - navigation "法的情報" [ref=e356]:
        - heading "法的情報" [level=2] [ref=e357]
        - list [ref=e358]:
          - listitem [ref=e359]:
            - link "利用規約" [ref=e360] [cursor=pointer]:
              - /url: /ja/terms
          - listitem [ref=e361]:
            - link "プライバシーポリシー" [ref=e362] [cursor=pointer]:
              - /url: /ja/privacy
          - listitem [ref=e363]:
            - link "リスク開示" [ref=e364] [cursor=pointer]:
              - /url: /ja/risk-disclosure
    - generic [ref=e365]:
      - paragraph [ref=e366]: LocaXは開発中で、まだ注文を受け付けていません。暗号資産は価格変動が大きく、リスクを伴います。本サイトの内容は金融アドバイスではありません。
      - paragraph [ref=e367]: © 2026 LocaX. All rights reserved.
    - generic [aria-hidden] [ref=e368]:
      - generic [ref=e369]: L
      - generic [ref=e371]: o
      - generic [ref=e373]: c
      - generic [ref=e375]: a
      - generic [ref=e377]: X
  - button "Open Next.js Dev Tools" [ref=e384] [cursor=pointer]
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