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
            - /url: /en
            - generic [ref=e33]: EN
          - link "Русский" [ref=e34] [cursor=pointer]:
            - /url: /ru
            - generic [ref=e35]: RU
          - link "中文" [ref=e36] [cursor=pointer]:
            - /url: /zh
            - generic [ref=e37]: 中
          - link "日本語" [ref=e38] [cursor=pointer]:
            - /url: /ja
            - generic [ref=e40]: 日
        - link "試算する" [ref=e42] [cursor=pointer]:
          - /url: /ja#calculator
  - main [ref=e45]:
    - generic [ref=e46]:
      - generic [ref=e48]:
        - generic [ref=e49]:
          - heading "USDT を ルピア に。 現金 を クタ と デンパサール へ。" [level=1] [ref=e50]:
            - generic [ref=e51]:
              - generic [ref=e52]: USDT
              - generic [ref=e54]: を
              - generic [ref=e56]: ルピア
              - generic [ref=e58]: に。
            - generic [ref=e60]:
              - generic [ref=e61]: 現金
              - generic [ref=e63]: を
              - generic [ref=e65]: クタ
              - generic [ref=e67]: と
              - generic [ref=e69]: デンパサール
              - generic [ref=e71]: へ。
          - paragraph [ref=e73]: 旅行者向けの明瞭なUSDT・ルピア交換。バリ島の一部エリアでは、滞在先へ現金をお届けします。
        - region "交換シミュレーター" [ref=e75]:
          - generic [ref=e76]:
            - heading "交換シミュレーター" [level=2] [ref=e77]
            - generic [ref=e78]: デモレート（実勢ではありません）
          - generic [ref=e80]:
            - generic [ref=e81]:
              - generic [ref=e82]: 送る金額
              - generic [ref=e83]:
                - textbox "送る金額" [ref=e84]: "1000"
                - generic [ref=e85]: USDT
              - paragraph [ref=e86]: 最低 20 · 最高 5,000 USDT
            - generic [ref=e87]:
              - paragraph [ref=e88]: 受取額（目安）
              - paragraph [ref=e89]:
                - generic [ref=e90]:
                  - generic [ref=e91]: Rp16,137,000
                  - generic [aria-hidden] [ref=e92]:
                    - generic [ref=e93]: R
                    - generic [ref=e94]: p
                    - generic [ref=e95]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e96]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e97]: ","
                    - generic [ref=e98]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e99]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e100]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e101]: ","
                    - generic [ref=e102]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e103]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e104]: 0 1 2 3 4 5 6 7 8 9
                - generic [ref=e105]: IDR
              - list [ref=e111]:
                - listitem [ref=e112]:
                  - generic [ref=e114]: 受取見込額
                  - generic [ref=e115]: 97.8%
                - listitem [ref=e116]:
                  - generic [ref=e118]: サービス手数料
                  - generic [ref=e119]: 2.0%
                - listitem [ref=e120]:
                  - generic [ref=e122]: ネットワーク手数料
                  - generic [ref=e123]: 0.2%
            - generic [ref=e124]:
              - generic [ref=e125]:
                - generic [ref=e126]:
                  - generic [ref=e127]: ネットワーク
                  - combobox "ネットワーク" [ref=e129] [cursor=pointer]:
                    - option "TRON (TRC-20)" [selected]
                    - option "BNB Smart Chain (BEP-20)"
                  - paragraph [ref=e130]: USDTを送るブロックチェーンです。お使いのウォレットと同じものを選んでください。
                - link "USDTは初めて？5分ガイド" [ref=e131] [cursor=pointer]:
                  - /url: /ja/guide
              - generic [ref=e132]:
                - paragraph [ref=e133]: 受取方法
                - radiogroup "受取方法" [ref=e134]:
                  - radio "現金配達" [checked] [ref=e135]
                  - radio "銀行振込" [ref=e137]
                  - radio "電子ウォレット" [ref=e138]
            - generic [ref=e139]:
              - paragraph [ref=e140]: 配達エリア
              - radiogroup "配達エリア" [ref=e141]:
                - radio "クタ Rp50,000" [checked] [ref=e142]:
                  - generic [ref=e147]:
                    - generic [ref=e148]: クタ
                    - generic [ref=e149]: Rp50,000
                - radio "デンパサール Rp60,000" [ref=e150]:
                  - generic [ref=e154]:
                    - generic [ref=e155]: デンパサール
                    - generic [ref=e156]: Rp60,000
            - generic [ref=e157]:
              - paragraph [ref=e158]: 注文受付はまだ開始していません。金額はプレビューです。
              - link "この後の流れを見る" [ref=e159] [cursor=pointer]:
                - /url: "#route"
      - generic [ref=e162]:
        - generic [ref=e163]:
          - paragraph [aria-hidden] [ref=e164]: "01"
          - heading "同意 する 前 に、 すべて の 手数料 を 表示" [level=2] [ref=e165]:
            - generic [ref=e166]: 同意
            - generic [ref=e168]: する
            - generic [ref=e170]: 前
            - generic [ref=e172]: に、
            - generic [ref=e174]: すべて
            - generic [ref=e176]: の
            - generic [ref=e178]: 手数料
            - generic [ref=e180]: を
            - generic [ref=e182]: 表示
          - paragraph [ref=e184]: 現金配達には、エリアに応じた配達料がかかります。
          - generic [ref=e185]:
            - generic [ref=e186]: デモレート（実勢ではありません）
            - paragraph [ref=e188]: サービス手数料は換算額から差し引かれます。 利用できる受取方法は変わることがあります。
            - paragraph [ref=e189]: このレートはプレビュー用の仮の値です。実際の市場レートは今後のリリースで接続します。
        - generic [ref=e190]:
          - heading "内訳" [level=3] [ref=e191]
          - generic [ref=e193]:
            - generic [ref=e194]:
              - term [ref=e195]:
                - text: USDT/IDRレート
                - generic [ref=e196]: 1 USDT
              - definition [ref=e197]: Rp16,500
            - generic [ref=e198]:
              - term [ref=e199]:
                - text: 換算額
                - generic [ref=e200]: 1,000 USDT × Rp16,500
              - definition [ref=e201]: Rp16,500,000
            - generic [ref=e202]:
              - term [ref=e203]: サービス手数料 (2%)
              - definition [ref=e204]: −Rp330,000
            - generic [ref=e205]:
              - term [ref=e206]:
                - text: ネットワーク手数料 (TRC-20)
                - generic [ref=e207]: 2 USDT
              - definition [ref=e208]: −Rp33,000
            - generic [ref=e210]:
              - term [ref=e211]: 受取見込額
              - definition [ref=e212]: Rp16,137,000
            - generic [ref=e213]:
              - term [ref=e214]:
                - text: 配達料 (クタ)
                - generic [ref=e215]: 受取額とは別にお支払いいただきます。
              - definition [ref=e216]: Rp50,000
      - generic [ref=e218]:
        - generic [ref=e219]:
          - paragraph [aria-hidden] [ref=e220]: "02"
          - generic [ref=e221]:
            - heading "ご利用 の 流れ" [level=2] [ref=e222]:
              - generic [ref=e223]: ご利用
              - generic [ref=e225]: の
              - generic [ref=e227]: 流れ
            - paragraph [ref=e229]: ウォレットのUSDTが手元のルピアになるまで、4ステップです。
        - list [ref=e234]:
          - listitem [ref=e235]:
            - generic [aria-hidden] [ref=e236]: "01"
            - heading "USDTの金額を入力" [level=3] [ref=e237]
            - paragraph [ref=e238]: 交換したい額と受取方法を選びます。
          - listitem [ref=e239]:
            - generic [aria-hidden] [ref=e240]: "02"
            - heading "レートと手数料を確認" [level=3] [ref=e241]
            - paragraph [ref=e242]: 確定前に、レート・サービス手数料・ネットワーク手数料・配達料が別々の行で表示されます。
          - listitem [ref=e243]:
            - generic [aria-hidden] [ref=e244]: "03"
            - heading "選んだネットワークでUSDTを送金" [level=3] [ref=e245]
            - paragraph [ref=e246]: 注文に表示されたウォレットアドレスとネットワークを使います。ネットワークは完全に一致させてください。
          - listitem [ref=e247]:
            - generic [aria-hidden] [ref=e248]: "04"
            - heading "ルピアを受け取る" [level=3] [ref=e249]
            - paragraph [ref=e250]: 入金を確認した後、現金配達・銀行振込・電子ウォレットでお支払いします。
      - generic [ref=e252]:
        - paragraph [aria-hidden] [ref=e253]: "03"
        - generic [ref=e254]:
          - heading "バリ島 の 現金 配達 エリア" [level=2] [ref=e255]:
            - generic [ref=e256]: バリ島
            - generic [ref=e258]: の
            - generic [ref=e260]: 現金
            - generic [ref=e262]: 配達
            - generic [ref=e264]: エリア
          - paragraph [ref=e266]: 予定エリアです。注文はまだ受け付けていません。
        - generic [ref=e268]:
          - article [ref=e270]:
            - heading "クタ" [level=3] [ref=e272]
            - paragraph [ref=e280]: 空港に近いにぎやかなビーチ。ショップやナイトライフが豊富です。
            - generic [ref=e281]:
              - generic [ref=e282]:
                - term [ref=e283]: 配達料の目安
                - definition [ref=e284]: Rp50,000
              - generic [ref=e285]:
                - term [ref=e286]: 所要時間の目安
                - definition [ref=e287]: 2〜4時間
            - generic [ref=e288]:
              - generic [ref=e289]: 予定エリア
              - button "このエリアを選ぶ" [pressed] [ref=e291]
          - article [ref=e293]:
            - heading "デンパサール" [level=3] [ref=e295]
            - paragraph [ref=e303]: バリの州都。地元の市場と日常の街の暮らしがあります。
            - generic [ref=e304]:
              - generic [ref=e305]:
                - term [ref=e306]: 配達料の目安
                - definition [ref=e307]: Rp60,000
              - generic [ref=e308]:
                - term [ref=e309]: 所要時間の目安
                - definition [ref=e310]: 2〜4時間
            - generic [ref=e311]:
              - generic [ref=e312]: 予定エリア
              - button "このエリアを選ぶ" [ref=e314]
        - paragraph [ref=e315]: 参考値です。料金・所要時間・対応状況は運営者が定め、予告なく変更される場合があります。配達時間は目安であり、保証ではありません。
      - generic [ref=e317]:
        - generic [ref=e318]:
          - paragraph [aria-hidden] [ref=e319]: "04"
          - heading "よく ある 質問" [level=2] [ref=e320]:
            - generic [ref=e321]: よく
            - generic [ref=e323]: ある
            - generic [ref=e325]: 質問
          - paragraph [ref=e327]: 旅行者からよく寄せられる質問に簡潔にお答えします。
          - link "USDTは初めて？5分ガイド" [ref=e328] [cursor=pointer]:
            - /url: /ja/guide
        - generic [ref=e329]:
          - group [ref=e330]:
            - generic "USDTとは何ですか？" [ref=e331] [cursor=pointer]
          - group [ref=e334]:
            - generic "どのブロックチェーンに対応していますか？" [ref=e335] [cursor=pointer]
          - group [ref=e338]:
            - generic "違うネットワークでUSDTを送るとどうなりますか？" [ref=e339] [cursor=pointer]
          - group [ref=e342]:
            - generic "ガス代とは？" [ref=e343] [cursor=pointer]
          - group [ref=e346]:
            - generic "インドネシアの銀行口座がなくても交換できますか？" [ref=e347] [cursor=pointer]
          - group [ref=e350]:
            - generic "交換にはどのくらい時間がかかりますか？" [ref=e351] [cursor=pointer]
      - generic [ref=e355]:
        - heading "受取 額 を 確認 しま せん か？" [level=2] [ref=e356]:
          - generic [ref=e357]: 受取
          - generic [ref=e359]: 額
          - generic [ref=e361]: を
          - generic [ref=e363]: 確認
          - generic [ref=e365]: しま
          - generic [ref=e367]: せん
          - generic [ref=e369]: か？
        - paragraph [ref=e371]: シミュレーターで、すべての手数料を含めた交換内容を確認できます。
        - generic [ref=e372]:
          - link "試算する" [ref=e374] [cursor=pointer]:
            - /url: "#calculator"
          - link "USDTは初めて？ガイドを読む" [ref=e375] [cursor=pointer]:
            - /url: /ja/guide
  - contentinfo [ref=e376]:
    - generic [ref=e378]:
      - paragraph [ref=e379]: インドネシアの旅行者向けUSDT・ルピア交換。
      - navigation "サイト" [ref=e380]:
        - heading "サイト" [level=2] [ref=e381]
        - list [ref=e382]:
          - listitem [ref=e383]:
            - link "ガイド" [ref=e384] [cursor=pointer]:
              - /url: /ja/guide
          - listitem [ref=e385]:
            - link "注文を追跡" [ref=e386] [cursor=pointer]:
              - /url: /ja/track
      - navigation "法的情報" [ref=e387]:
        - heading "法的情報" [level=2] [ref=e388]
        - list [ref=e389]:
          - listitem [ref=e390]:
            - link "利用規約" [ref=e391] [cursor=pointer]:
              - /url: /ja/terms
          - listitem [ref=e392]:
            - link "プライバシーポリシー" [ref=e393] [cursor=pointer]:
              - /url: /ja/privacy
          - listitem [ref=e394]:
            - link "リスク開示" [ref=e395] [cursor=pointer]:
              - /url: /ja/risk-disclosure
    - generic [ref=e396]:
      - paragraph [ref=e397]: LocaXは開発中で、まだ注文を受け付けていません。暗号資産は価格変動が大きく、リスクを伴います。本サイトの内容は金融アドバイスではありません。
      - paragraph [ref=e398]: © 2026 LocaX. All rights reserved.
    - generic [aria-hidden] [ref=e399]:
      - generic [ref=e400]: L
      - generic [ref=e402]: o
      - generic [ref=e404]: c
      - generic [ref=e406]: a
      - generic [ref=e408]: X
  - button "Open Next.js Dev Tools" [ref=e415] [cursor=pointer]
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