# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: site.spec.ts >> ja/guide loads, has one h1, no overflow, no console errors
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
        - listitem [ref=e25]:
          - link "注文を追跡" [ref=e26] [cursor=pointer]:
            - /url: /ja/track
        - listitem [ref=e28]:
          - link "よくある質問" [ref=e29] [cursor=pointer]:
            - /url: /ja#faq
      - generic [ref=e31]:
        - generic [ref=e32]:
          - link "English" [ref=e33] [cursor=pointer]:
            - /url: /en/guide
            - generic [ref=e34]: EN
          - link "Русский" [ref=e35] [cursor=pointer]:
            - /url: /ru/guide
            - generic [ref=e36]: RU
          - link "中文" [ref=e37] [cursor=pointer]:
            - /url: /zh/guide
            - generic [ref=e38]: 中
          - link "日本語" [ref=e39] [cursor=pointer]:
            - /url: /ja/guide
            - generic [ref=e41]: 日
        - link "試算する" [ref=e43] [cursor=pointer]:
          - /url: /ja#calculator
  - main [ref=e46]:
    - generic [ref=e47]:
      - generic [ref=e49]:
        - paragraph [ref=e50]: 約5分
        - heading "はじめて の 両替 を、 一歩 ずつ" [level=1] [ref=e51]:
          - generic [ref=e52]: はじめて
          - generic [ref=e54]: の
          - generic [ref=e56]: 両替
          - generic [ref=e58]: を、
          - generic [ref=e60]: 一歩
          - generic [ref=e62]: ずつ
        - paragraph [ref=e64]: USDT を送ったことがない方へ。5分で、取り返しのつかない2つのミスを避ける方法がわかります。
      - generic [ref=e66]:
        - navigation "目次" [ref=e67]:
          - paragraph [ref=e68]: 目次
          - list [ref=e71]:
            - listitem [ref=e72]:
              - link "01 必要なもの" [ref=e73] [cursor=pointer]:
                - /url: "#need"
                - generic [ref=e75]: "01"
                - generic [ref=e76]: 必要なもの
            - listitem [ref=e77]:
              - link "02 USDT はネットワークを通る" [ref=e78] [cursor=pointer]:
                - /url: "#networks"
                - generic [ref=e79]: "02"
                - generic [ref=e80]: USDT はネットワークを通る
            - listitem [ref=e81]:
              - link "03 アドレスは毎回確認" [ref=e82] [cursor=pointer]:
                - /url: "#address"
                - generic [ref=e83]: "03"
                - generic [ref=e84]: アドレスは毎回確認
            - listitem [ref=e85]:
              - link "04 表示された金額を送る" [ref=e86] [cursor=pointer]:
                - /url: "#amount"
                - generic [ref=e87]: "04"
                - generic [ref=e88]: 表示された金額を送る
            - listitem [ref=e89]:
              - link "05 そのあと" [ref=e90] [cursor=pointer]:
                - /url: "#after"
                - generic [ref=e91]: "05"
                - generic [ref=e92]: そのあと
            - listitem [ref=e93]:
              - link "06 安全のために" [ref=e94] [cursor=pointer]:
                - /url: "#safety"
                - generic [ref=e95]: "06"
                - generic [ref=e96]: 安全のために
        - generic [ref=e97]:
          - region "必要なもの" [ref=e98]:
            - paragraph [aria-hidden] [ref=e99]: "01"
            - heading "必要 な もの" [level=2] [ref=e100]:
              - generic [ref=e101]: 必要
              - generic [ref=e103]: な
              - generic [ref=e105]: もの
            - list [ref=e108]:
              - listitem [ref=e109]:
                - heading "USDT のあるウォレット" [level=3] [ref=e114]
                - paragraph [ref=e115]: USDT を送れるウォレットや取引所アプリ。Trust Wallet、Binance、OKX など。
              - listitem [ref=e116]:
                - heading "約10分" [level=3] [ref=e121]
                - paragraph [ref=e122]: 見積もりの確認、送金、ネットワーク承認の数分。
              - listitem [ref=e123]:
                - heading "滞在先" [level=3] [ref=e128]
                - paragraph [ref=e129]: 現金ならクタまたはデンパサールの住所。銀行や電子ウォレットなら口座情報。
          - region "USDT はネットワークを通る" [ref=e130]:
            - paragraph [aria-hidden] [ref=e131]: "02"
            - heading "USDT は ネットワーク を 通る" [level=2] [ref=e132]:
              - generic [ref=e133]: USDT
              - generic [ref=e135]: は
              - generic [ref=e137]: ネットワーク
              - generic [ref=e139]: を
              - generic [ref=e141]: 通る
            - generic [ref=e143]:
              - paragraph [ref=e144]: 同じ USDT でも、荷物が違う道を通るように、異なるネットワークで送れます。ウォレットと LocaX のアドレスは同じ道でなければなりません。試してみましょう：
              - generic [ref=e145]:
                - generic [ref=e146]:
                  - generic [ref=e147]:
                    - paragraph [ref=e148]: ウォレットの送信ネットワーク
                    - radiogroup "ウォレットの送信ネットワーク" [ref=e149]:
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
                    - paragraph [ref=e158]: LocaX アドレスのネットワーク
                    - radiogroup "LocaX アドレスのネットワーク" [ref=e159]:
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
                  - generic [ref=e173]: 同じネットワーク。USDT は届きます。
                - paragraph [ref=e174]: 注文ページでは、アドレスの横にネットワークが表示されます。ウォレットでそれと同じものを選んでください。
          - region "アドレスは毎回確認" [ref=e175]:
            - paragraph [aria-hidden] [ref=e176]: "03"
            - heading "アドレス は 毎回 確認" [level=2] [ref=e177]:
              - generic [ref=e178]: アドレス
              - generic [ref=e180]: は
              - generic [ref=e182]: 毎回
              - generic [ref=e184]: 確認
            - generic [ref=e186]:
              - paragraph [ref=e187]: コピーしたアドレスを似たものにすり替えるマルウェアがあります。送信前に、先頭・中央・末尾を確認しましょう。
              - generic [ref=e188]:
                - generic [ref=e189]:
                  - generic [ref=e190]:
                    - paragraph [ref=e191]:
                      - generic [ref=e192]: 注文ページのアドレス
                      - generic [ref=e193]: 例です。送金しないでください
                    - paragraph [aria-hidden] [ref=e194]: TQ7nExampLeLocaXAddrDoNotSendXy4Ws
                  - generic [ref=e195]:
                    - paragraph [ref=e196]:
                      - generic [ref=e197]: 貼り付けたアドレス
                      - generic [ref=e198]: 例です。送金しないでください
                    - paragraph [aria-hidden] [ref=e199]: TQ7nExampLeLocaXAbdrDoNotSendXy4Ws
                - button "比べる" [ref=e200]
                - status [ref=e201]
          - region "表示された金額を送る" [ref=e202]:
            - paragraph [aria-hidden] [ref=e203]: "04"
            - heading "表示 さ れ た 金額 を 送る" [level=2] [ref=e204]:
              - generic [ref=e205]: 表示
              - generic [ref=e207]: さ
              - generic [ref=e209]: れ
              - generic [ref=e211]: た
              - generic [ref=e213]: 金額
              - generic [ref=e215]: を
              - generic [ref=e217]: 送る
            - generic [ref=e224]:
              - paragraph [ref=e225]: タイマーが切れる前に、注文で指定された USDT を正確に送ってください。
              - paragraph [ref=e226]: 見積もりの有効時間は限られています。切れたら送金せず、新しい注文を作成してください。
              - paragraph [ref=e227]: ウォレットは独自のネットワーク手数料を上乗せします。これはあなたがネットワークに支払うものです。
          - region "そのあと" [ref=e228]:
            - paragraph [aria-hidden] [ref=e229]: "05"
            - heading "その あと" [level=2] [ref=e230]:
              - generic [ref=e231]: その
              - generic [ref=e233]: あと
            - generic [ref=e235]:
              - paragraph [ref=e236]: すべての入金を担当者が手作業で確認し、支払います。メールやメッセージは届きません。注文ページが自動で更新されます。
              - list [ref=e237]:
                - listitem [ref=e239]:
                  - generic [aria-hidden] [ref=e240]: "1"
                  - paragraph [ref=e241]: 入金を確認
                - listitem [ref=e242]:
                  - generic [aria-hidden] [ref=e243]: "2"
                  - paragraph [ref=e244]: 入金と情報をチェック
                - listitem [ref=e245]:
                  - generic [aria-hidden] [ref=e246]: "3"
                  - paragraph [ref=e247]: ルピアをお支払い
              - link "注文を追跡 →" [ref=e248] [cursor=pointer]:
                - /url: /ja/track
          - region "安全のために" [ref=e249]:
            - paragraph [aria-hidden] [ref=e250]: "06"
            - heading "安全 の ため に" [level=2] [ref=e251]:
              - generic [ref=e252]: 安全
              - generic [ref=e254]: の
              - generic [ref=e256]: ため
              - generic [ref=e258]: に
            - list [ref=e261]:
              - listitem [ref=e262]:
                - heading "こちらから連絡することはありません" [level=3] [ref=e268]
                - paragraph [ref=e269]: LocaX から新しいアドレスやお得な話が届くことはありません。
              - listitem [ref=e270]:
                - heading "リカバリーフレーズは誰にも教えない" [level=3] [ref=e275]
                - paragraph [ref=e276]: ルピアの支払いには不要です。求める人はあなたのお金を狙っています。
              - listitem [ref=e277]:
                - heading "自分の注文ページだけ" [level=3] [ref=e282]
                - paragraph [ref=e283]: このサイトで作成した注文に表示されたアドレスにだけ送金してください。
      - generic [ref=e285]:
        - heading "準備 は いい です か？ 受取 額 を 確認" [level=2] [ref=e286]:
          - generic [ref=e287]: 準備
          - generic [ref=e289]: は
          - generic [ref=e291]: いい
          - generic [ref=e293]: です
          - generic [ref=e295]: か？
          - generic [ref=e297]: 受取
          - generic [ref=e299]: 額
          - generic [ref=e301]: を
          - generic [ref=e303]: 確認
        - paragraph [ref=e305]: 何かを確定する前に、計算機がすべての手数料を表示します。
        - generic [ref=e306]:
          - link "試算する" [ref=e308] [cursor=pointer]:
            - /url: /ja#calculator
          - link "注文を追跡" [ref=e309] [cursor=pointer]:
            - /url: /ja/track
  - contentinfo [ref=e310]:
    - generic [ref=e312]:
      - paragraph [ref=e313]: インドネシアの旅行者向けUSDT・ルピア交換。
      - navigation "サイト" [ref=e314]:
        - heading "サイト" [level=2] [ref=e315]
        - list [ref=e316]:
          - listitem [ref=e317]:
            - link "ガイド" [ref=e318] [cursor=pointer]:
              - /url: /ja/guide
          - listitem [ref=e319]:
            - link "注文を追跡" [ref=e320] [cursor=pointer]:
              - /url: /ja/track
      - navigation "法的情報" [ref=e321]:
        - heading "法的情報" [level=2] [ref=e322]
        - list [ref=e323]:
          - listitem [ref=e324]:
            - link "利用規約" [ref=e325] [cursor=pointer]:
              - /url: /ja/terms
          - listitem [ref=e326]:
            - link "プライバシーポリシー" [ref=e327] [cursor=pointer]:
              - /url: /ja/privacy
          - listitem [ref=e328]:
            - link "リスク開示" [ref=e329] [cursor=pointer]:
              - /url: /ja/risk-disclosure
    - generic [ref=e330]:
      - paragraph [ref=e331]: LocaXは開発中で、まだ注文を受け付けていません。暗号資産は価格変動が大きく、リスクを伴います。本サイトの内容は金融アドバイスではありません。
      - paragraph [ref=e332]: © 2026 LocaX. All rights reserved.
    - generic [aria-hidden] [ref=e333]:
      - generic [ref=e334]: L
      - generic [ref=e336]: o
      - generic [ref=e338]: c
      - generic [ref=e340]: a
      - generic [ref=e342]: X
  - button "Open Next.js Dev Tools" [ref=e349] [cursor=pointer]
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