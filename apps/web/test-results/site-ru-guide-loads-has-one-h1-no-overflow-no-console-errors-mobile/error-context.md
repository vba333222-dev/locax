# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: site.spec.ts >> ru/guide loads, has one h1, no overflow, no console errors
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
  - link "Перейти к содержимому" [ref=e2] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=e3]:
    - navigation "Main" [ref=e6]:
      - link "Главная LocaX" [ref=e8] [cursor=pointer]:
        - /url: /ru
        - generic [ref=e9]: LocaX
      - button "Открыть меню" [ref=e17]
  - main [ref=e19]:
    - generic [ref=e20]:
      - generic [ref=e22]:
        - paragraph [ref=e23]: 5 минут чтения
        - heading "Ваш первый обмен, шаг за шагом" [level=1] [ref=e24]:
          - generic [ref=e25]: Ваш
          - generic [ref=e27]: первый
          - generic [ref=e29]: обмен,
          - generic [ref=e31]: шаг
          - generic [ref=e33]: за
          - generic [ref=e35]: шагом
        - paragraph [ref=e37]: Ещё не отправляли USDT? Пять минут, и вы узнаете о двух ошибках, которые нельзя исправить.
      - generic [ref=e39]:
        - link "01 / 06 Что понадобится 1" [ref=e40] [cursor=pointer]:
          - /url: "#need"
          - generic [ref=e41]: 01 / 06
          - generic [ref=e42]: Что понадобится
          - progressbar "Прогресс чтения"
        - generic [ref=e43]:
          - region "Что понадобится" [ref=e44]:
            - paragraph [aria-hidden] [ref=e45]: "01"
            - heading "Что понадобится" [level=2] [ref=e46]:
              - generic [ref=e47]: Что
              - generic [ref=e49]: понадобится
            - list [ref=e52]:
              - listitem [ref=e53]:
                - heading "Кошелёк с USDT" [level=3] [ref=e58]
                - paragraph [ref=e59]: Любой кошелёк или биржа, которые умеют отправлять USDT, например Trust Wallet, Binance или OKX.
              - listitem [ref=e60]:
                - heading "Около десяти минут" [level=3] [ref=e65]
                - paragraph [ref=e66]: Проверить расчёт, отправить и подождать несколько минут подтверждения сети.
              - listitem [ref=e67]:
                - heading "Где вы живёте" [level=3] [ref=e72]
                - paragraph [ref=e73]: Для наличных — адрес в Куте или Денпасаре. Для банка или кошелька — реквизиты счёта.
          - region "USDT ходит по сетям" [ref=e74]:
            - paragraph [aria-hidden] [ref=e75]: "02"
            - heading "USDT ходит по сетям" [level=2] [ref=e76]:
              - generic [ref=e77]: USDT
              - generic [ref=e79]: ходит
              - generic [ref=e81]: по
              - generic [ref=e83]: сетям
            - generic [ref=e85]:
              - paragraph [ref=e86]: "Один и тот же USDT может идти по разным сетям, как посылка по разным дорогам. Ваш кошелёк и адрес LocaX должны быть на одной дороге. Попробуйте:"
              - generic [ref=e87]:
                - generic [ref=e88]:
                  - generic [ref=e89]:
                    - paragraph [ref=e90]: Ваш кошелёк отправляет через
                    - radiogroup "Ваш кошелёк отправляет через" [ref=e91]:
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
                    - paragraph [ref=e100]: Адрес LocaX в сети
                    - radiogroup "Адрес LocaX в сети" [ref=e101]:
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
                  - generic [ref=e115]: Сеть одна и та же. USDT дойдёт.
                - paragraph [ref=e116]: На странице заказа сеть указана рядом с адресом. Выберите в кошельке именно её.
          - region "Проверяйте адрес каждый раз" [ref=e117]:
            - paragraph [aria-hidden] [ref=e118]: "03"
            - heading "Проверяйте адрес каждый раз" [level=2] [ref=e119]:
              - generic [ref=e120]: Проверяйте
              - generic [ref=e122]: адрес
              - generic [ref=e124]: каждый
              - generic [ref=e126]: раз
            - generic [ref=e128]:
              - paragraph [ref=e129]: Некоторые вирусы подменяют скопированный адрес похожим. Сравните начало, середину и конец перед отправкой.
              - generic [ref=e130]:
                - generic [ref=e131]:
                  - generic [ref=e132]:
                    - paragraph [ref=e133]:
                      - generic [ref=e134]: Адрес на странице заказа
                      - generic [ref=e135]: Пример, не отправляйте
                    - paragraph [aria-hidden] [ref=e136]: TQ7nExampLeLocaXAddrDoNotSendXy4Ws
                  - generic [ref=e137]:
                    - paragraph [ref=e138]:
                      - generic [ref=e139]: Адрес, который вы вставили
                      - generic [ref=e140]: Пример, не отправляйте
                    - paragraph [aria-hidden] [ref=e141]: TQ7nExampLeLocaXAbdrDoNotSendXy4Ws
                - button "Сравнить" [ref=e142]
                - status [ref=e143]
          - region "Отправьте указанную сумму" [ref=e144]:
            - paragraph [aria-hidden] [ref=e145]: "04"
            - heading "Отправьте указанную сумму" [level=2] [ref=e146]:
              - generic [ref=e147]: Отправьте
              - generic [ref=e149]: указанную
              - generic [ref=e151]: сумму
            - generic [ref=e158]:
              - paragraph [ref=e159]: Отправьте ровно столько USDT, сколько указано в заказе, до окончания таймера.
              - paragraph [ref=e160]: Расчёт действует ограниченное время. Если время вышло, создайте новый заказ, а не отправляйте.
              - paragraph [ref=e161]: Кошелёк добавит свою комиссию сети сверху. Её платите вы, сети.
          - region "Что дальше" [ref=e162]:
            - paragraph [aria-hidden] [ref=e163]: "05"
            - heading "Что дальше" [level=2] [ref=e164]:
              - generic [ref=e165]: Что
              - generic [ref=e167]: дальше
            - generic [ref=e169]:
              - paragraph [ref=e170]: "Каждый перевод проверяет человек, затем выплачивает. Писем и сообщений нет: страница заказа обновляется сама."
              - list [ref=e171]:
                - listitem [ref=e173]:
                  - generic [aria-hidden] [ref=e174]: "1"
                  - paragraph [ref=e175]: Мы видим ваш перевод
                - listitem [ref=e176]:
                  - generic [aria-hidden] [ref=e177]: "2"
                  - paragraph [ref=e178]: Проверяем его и ваши данные
                - listitem [ref=e179]:
                  - generic [aria-hidden] [ref=e180]: "3"
                  - paragraph [ref=e181]: Выплачиваем рупии
              - link "Отследить заказ →" [ref=e182] [cursor=pointer]:
                - /url: /ru/track
          - region "Безопасность" [ref=e183]:
            - paragraph [aria-hidden] [ref=e184]: "06"
            - heading "Безопасность" [level=2] [ref=e185]
            - list [ref=e189]:
              - listitem [ref=e190]:
                - heading "Мы не пишем первыми" [level=3] [ref=e196]
                - paragraph [ref=e197]: Никто из LocaX не свяжется с вами с новым адресом или выгодным предложением.
              - listitem [ref=e198]:
                - heading "Никому не сообщайте фразу восстановления" [level=3] [ref=e203]
                - paragraph [ref=e204]: Она не нужна, чтобы выплатить вам рупии. Кто её просит — хочет забрать ваши деньги.
              - listitem [ref=e205]:
                - heading "Только ваша страница заказа" [level=3] [ref=e210]
                - paragraph [ref=e211]: Отправляйте только на адрес из заказа, который вы создали на этом сайте.
      - generic [ref=e213]:
        - heading "Готовы? Посмотрите, сколько получите" [level=2] [ref=e214]:
          - generic [ref=e215]: Готовы?
          - generic [ref=e217]: Посмотрите,
          - generic [ref=e219]: сколько
          - generic [ref=e221]: получите
        - paragraph [ref=e223]: Калькулятор показывает все комиссии до того, как вы что-либо подтвердите.
        - generic [ref=e224]:
          - link "Калькулятор" [ref=e226] [cursor=pointer]:
            - /url: /ru#calculator
          - link "Отследить заказ" [ref=e227] [cursor=pointer]:
            - /url: /ru/track
  - contentinfo [ref=e228]:
    - generic [ref=e230]:
      - paragraph [ref=e231]: USDT в рупии для путешественников по Индонезии.
      - navigation "Разделы" [ref=e232]:
        - heading "Разделы" [level=2] [ref=e233]
        - list [ref=e234]:
          - listitem [ref=e235]:
            - link "Гид" [ref=e236] [cursor=pointer]:
              - /url: /ru/guide
          - listitem [ref=e237]:
            - link "Отследить заказ" [ref=e238] [cursor=pointer]:
              - /url: /ru/track
      - navigation "Документы" [ref=e239]:
        - heading "Документы" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Условия обслуживания" [ref=e243] [cursor=pointer]:
              - /url: /ru/terms
          - listitem [ref=e244]:
            - link "Политика конфиденциальности" [ref=e245] [cursor=pointer]:
              - /url: /ru/privacy
          - listitem [ref=e246]:
            - link "Уведомление о рисках" [ref=e247] [cursor=pointer]:
              - /url: /ru/risk-disclosure
    - generic [ref=e248]:
      - paragraph [ref=e249]: LocaX находится в разработке и пока не принимает заявки. Криптоактивы волатильны и несут риски. Ничто на этом сайте не является финансовой консультацией.
      - paragraph [ref=e250]: © 2026 LocaX. Все права защищены.
    - generic [aria-hidden] [ref=e251]:
      - generic [ref=e252]: L
      - generic [ref=e254]: o
      - generic [ref=e256]: c
      - generic [ref=e258]: a
      - generic [ref=e260]: X
  - button "Open Next.js Dev Tools" [ref=e267] [cursor=pointer]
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