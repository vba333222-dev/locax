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
      - button "メニューを開く" [ref=e17]
  - main [ref=e19]:
    - generic [ref=e20]:
      - generic [ref=e22]:
        - paragraph [ref=e23]: 約5分
        - heading "はじめて の 両替 を、 一歩 ずつ" [level=1] [ref=e24]:
          - generic [ref=e25]: はじめて
          - generic [ref=e27]: の
          - generic [ref=e29]: 両替
          - generic [ref=e31]: を、
          - generic [ref=e33]: 一歩
          - generic [ref=e35]: ずつ
        - paragraph [ref=e37]: USDT を送ったことがない方へ。5分で、取り返しのつかない2つのミスを避ける方法がわかります。
      - generic [ref=e39]:
        - link "01 / 06 必要なもの 1" [ref=e40] [cursor=pointer]:
          - /url: "#need"
          - generic [ref=e41]: 01 / 06
          - generic [ref=e42]: 必要なもの
          - progressbar "読み進み具合"
        - generic [ref=e43]:
          - region "必要なもの" [ref=e44]:
            - paragraph [aria-hidden] [ref=e45]: "01"
            - heading "必要 な もの" [level=2] [ref=e46]:
              - generic [ref=e47]: 必要
              - generic [ref=e49]: な
              - generic [ref=e51]: もの
            - list [ref=e54]:
              - listitem [ref=e55]:
                - heading "USDT のあるウォレット" [level=3] [ref=e60]
                - paragraph [ref=e61]: USDT を送れるウォレットや取引所アプリ。Trust Wallet、Binance、OKX など。
              - listitem [ref=e62]:
                - heading "約10分" [level=3] [ref=e67]
                - paragraph [ref=e68]: 見積もりの確認、送金、ネットワーク承認の数分。
              - listitem [ref=e69]:
                - heading "滞在先" [level=3] [ref=e74]
                - paragraph [ref=e75]: 現金ならクタまたはデンパサールの住所。銀行や電子ウォレットなら口座情報。
          - region "USDT はネットワークを通る" [ref=e76]:
            - paragraph [aria-hidden] [ref=e77]: "02"
            - heading "USDT は ネットワーク を 通る" [level=2] [ref=e78]:
              - generic [ref=e79]: USDT
              - generic [ref=e81]: は
              - generic [ref=e83]: ネットワーク
              - generic [ref=e85]: を
              - generic [ref=e87]: 通る
            - generic [ref=e89]:
              - paragraph [ref=e90]: 同じ USDT でも、荷物が違う道を通るように、異なるネットワークで送れます。ウォレットと LocaX のアドレスは同じ道でなければなりません。試してみましょう：
              - generic [ref=e91]:
                - generic [ref=e92]:
                  - generic [ref=e93]:
                    - paragraph [ref=e94]: ウォレットの送信ネットワーク
                    - radiogroup "ウォレットの送信ネットワーク" [ref=e95]:
                      - radio "TRON (TRC-20)" [checked] [ref=e96]:
                        - text: TRON
                        - generic [ref=e98]: (TRC-20)
                      - radio "BNB Smart Chain (BEP-20)" [ref=e99]:
                        - text: BNB Smart Chain
                        - generic [ref=e100]: (BEP-20)
                      - radio "Ethereum (ERC-20)" [ref=e101]:
                        - text: Ethereum
                        - generic [ref=e102]: (ERC-20)
                  - generic [ref=e103]:
                    - paragraph [ref=e104]: LocaX アドレスのネットワーク
                    - radiogroup "LocaX アドレスのネットワーク" [ref=e105]:
                      - radio "TRON (TRC-20)" [checked] [ref=e106]:
                        - text: TRON
                        - generic [ref=e108]: (TRC-20)
                      - radio "BNB Smart Chain (BEP-20)" [ref=e109]:
                        - text: BNB Smart Chain
                        - generic [ref=e110]: (BEP-20)
                - generic [aria-hidden] [ref=e111]:
                  - generic [ref=e112]: W
                  - generic [ref=e114]: LX
                - status [ref=e115]:
                  - generic [ref=e119]: 同じネットワーク。USDT は届きます。
                - paragraph [ref=e120]: 注文ページでは、アドレスの横にネットワークが表示されます。ウォレットでそれと同じものを選んでください。
          - region "アドレスは毎回確認" [ref=e121]:
            - paragraph [aria-hidden] [ref=e122]: "03"
            - heading "アドレス は 毎回 確認" [level=2] [ref=e123]:
              - generic [ref=e124]: アドレス
              - generic [ref=e126]: は
              - generic [ref=e128]: 毎回
              - generic [ref=e130]: 確認
            - generic [ref=e132]:
              - paragraph [ref=e133]: コピーしたアドレスを似たものにすり替えるマルウェアがあります。送信前に、先頭・中央・末尾を確認しましょう。
              - generic [ref=e134]:
                - generic [ref=e135]:
                  - generic [ref=e136]:
                    - paragraph [ref=e137]:
                      - generic [ref=e138]: 注文ページのアドレス
                      - generic [ref=e139]: 例です。送金しないでください
                    - paragraph [aria-hidden] [ref=e140]: TQ7nExampLeLocaXAddrDoNotSendXy4Ws
                  - generic [ref=e141]:
                    - paragraph [ref=e142]:
                      - generic [ref=e143]: 貼り付けたアドレス
                      - generic [ref=e144]: 例です。送金しないでください
                    - paragraph [aria-hidden] [ref=e145]: TQ7nExampLeLocaXAbdrDoNotSendXy4Ws
                - button "比べる" [ref=e146]
                - status [ref=e147]
          - region "表示された金額を送る" [ref=e148]:
            - paragraph [aria-hidden] [ref=e149]: "04"
            - heading "表示 さ れ た 金額 を 送る" [level=2] [ref=e150]:
              - generic [ref=e151]: 表示
              - generic [ref=e153]: さ
              - generic [ref=e155]: れ
              - generic [ref=e157]: た
              - generic [ref=e159]: 金額
              - generic [ref=e161]: を
              - generic [ref=e163]: 送る
            - generic [ref=e170]:
              - paragraph [ref=e171]: タイマーが切れる前に、注文で指定された USDT を正確に送ってください。
              - paragraph [ref=e172]: 見積もりの有効時間は限られています。切れたら送金せず、新しい注文を作成してください。
              - paragraph [ref=e173]: ウォレットは独自のネットワーク手数料を上乗せします。これはあなたがネットワークに支払うものです。
          - region "そのあと" [ref=e174]:
            - paragraph [aria-hidden] [ref=e175]: "05"
            - heading "その あと" [level=2] [ref=e176]:
              - generic [ref=e177]: その
              - generic [ref=e179]: あと
            - generic [ref=e181]:
              - paragraph [ref=e182]: すべての入金を担当者が手作業で確認し、支払います。メールやメッセージは届きません。注文ページが自動で更新されます。
              - list [ref=e183]:
                - listitem [ref=e185]:
                  - generic [aria-hidden] [ref=e186]: "1"
                  - paragraph [ref=e187]: 入金を確認
                - listitem [ref=e188]:
                  - generic [aria-hidden] [ref=e189]: "2"
                  - paragraph [ref=e190]: 入金と情報をチェック
                - listitem [ref=e191]:
                  - generic [aria-hidden] [ref=e192]: "3"
                  - paragraph [ref=e193]: ルピアをお支払い
              - link "注文を追跡 →" [ref=e194] [cursor=pointer]:
                - /url: /ja/track
          - region "安全のために" [ref=e195]:
            - paragraph [aria-hidden] [ref=e196]: "06"
            - heading "安全 の ため に" [level=2] [ref=e197]:
              - generic [ref=e198]: 安全
              - generic [ref=e200]: の
              - generic [ref=e202]: ため
              - generic [ref=e204]: に
            - list [ref=e207]:
              - listitem [ref=e208]:
                - heading "こちらから連絡することはありません" [level=3] [ref=e214]
                - paragraph [ref=e215]: LocaX から新しいアドレスやお得な話が届くことはありません。
              - listitem [ref=e216]:
                - heading "リカバリーフレーズは誰にも教えない" [level=3] [ref=e221]
                - paragraph [ref=e222]: ルピアの支払いには不要です。求める人はあなたのお金を狙っています。
              - listitem [ref=e223]:
                - heading "自分の注文ページだけ" [level=3] [ref=e228]
                - paragraph [ref=e229]: このサイトで作成した注文に表示されたアドレスにだけ送金してください。
      - generic [ref=e231]:
        - heading "準備 は いい です か？ 受取 額 を 確認" [level=2] [ref=e232]:
          - generic [ref=e233]: 準備
          - generic [ref=e235]: は
          - generic [ref=e237]: いい
          - generic [ref=e239]: です
          - generic [ref=e241]: か？
          - generic [ref=e243]: 受取
          - generic [ref=e245]: 額
          - generic [ref=e247]: を
          - generic [ref=e249]: 確認
        - paragraph [ref=e251]: 何かを確定する前に、計算機がすべての手数料を表示します。
        - generic [ref=e252]:
          - link "試算する" [ref=e254] [cursor=pointer]:
            - /url: /ja#calculator
          - link "注文を追跡" [ref=e255] [cursor=pointer]:
            - /url: /ja/track
  - contentinfo [ref=e256]:
    - generic [ref=e258]:
      - paragraph [ref=e259]: インドネシアの旅行者向けUSDT・ルピア交換。
      - navigation "サイト" [ref=e260]:
        - heading "サイト" [level=2] [ref=e261]
        - list [ref=e262]:
          - listitem [ref=e263]:
            - link "ガイド" [ref=e264] [cursor=pointer]:
              - /url: /ja/guide
          - listitem [ref=e265]:
            - link "注文を追跡" [ref=e266] [cursor=pointer]:
              - /url: /ja/track
      - navigation "法的情報" [ref=e267]:
        - heading "法的情報" [level=2] [ref=e268]
        - list [ref=e269]:
          - listitem [ref=e270]:
            - link "利用規約" [ref=e271] [cursor=pointer]:
              - /url: /ja/terms
          - listitem [ref=e272]:
            - link "プライバシーポリシー" [ref=e273] [cursor=pointer]:
              - /url: /ja/privacy
          - listitem [ref=e274]:
            - link "リスク開示" [ref=e275] [cursor=pointer]:
              - /url: /ja/risk-disclosure
    - generic [ref=e276]:
      - paragraph [ref=e277]: LocaXは開発中で、まだ注文を受け付けていません。暗号資産は価格変動が大きく、リスクを伴います。本サイトの内容は金融アドバイスではありません。
      - paragraph [ref=e278]: © 2026 LocaX. All rights reserved.
    - generic [aria-hidden] [ref=e279]:
      - generic [ref=e280]: L
      - generic [ref=e282]: o
      - generic [ref=e284]: c
      - generic [ref=e286]: a
      - generic [ref=e288]: X
  - button "Open Next.js Dev Tools" [ref=e295] [cursor=pointer]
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