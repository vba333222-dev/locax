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
      - list [ref=e17]:
        - listitem [ref=e18]:
          - link "Как это работает" [ref=e19] [cursor=pointer]:
            - /url: /ru#route
        - listitem [ref=e21]:
          - link "Гид" [ref=e22] [cursor=pointer]:
            - /url: /ru/guide
        - listitem [ref=e25]:
          - link "Отследить заказ" [ref=e26] [cursor=pointer]:
            - /url: /ru/track
        - listitem [ref=e28]:
          - link "Вопросы" [ref=e29] [cursor=pointer]:
            - /url: /ru#faq
      - generic [ref=e31]:
        - generic [ref=e32]:
          - link "English" [ref=e33] [cursor=pointer]:
            - /url: /en/guide
            - generic [ref=e34]: EN
          - link "Русский" [ref=e35] [cursor=pointer]:
            - /url: /ru/guide
            - generic [ref=e37]: RU
          - link "中文" [ref=e38] [cursor=pointer]:
            - /url: /zh/guide
            - generic [ref=e39]: 中
          - link "日本語" [ref=e40] [cursor=pointer]:
            - /url: /ja/guide
            - generic [ref=e41]: 日
        - link "Калькулятор" [ref=e43] [cursor=pointer]:
          - /url: /ru#calculator
  - main [ref=e46]:
    - generic [ref=e47]:
      - generic [ref=e49]:
        - paragraph [ref=e50]: 5 минут чтения
        - heading "Ваш первый обмен, шаг за шагом" [level=1] [ref=e51]:
          - generic [ref=e52]: Ваш
          - generic [ref=e54]: первый
          - generic [ref=e56]: обмен,
          - generic [ref=e58]: шаг
          - generic [ref=e60]: за
          - generic [ref=e62]: шагом
        - paragraph [ref=e64]: Ещё не отправляли USDT? Пять минут, и вы узнаете о двух ошибках, которые нельзя исправить.
      - generic [ref=e66]:
        - navigation "Содержание" [ref=e67]:
          - paragraph [ref=e68]: Содержание
          - list [ref=e71]:
            - listitem [ref=e72]:
              - link "01 Что понадобится" [ref=e73] [cursor=pointer]:
                - /url: "#need"
                - generic [ref=e75]: "01"
                - generic [ref=e76]: Что понадобится
            - listitem [ref=e77]:
              - link "02 USDT ходит по сетям" [ref=e78] [cursor=pointer]:
                - /url: "#networks"
                - generic [ref=e79]: "02"
                - generic [ref=e80]: USDT ходит по сетям
            - listitem [ref=e81]:
              - link "03 Проверяйте адрес каждый раз" [ref=e82] [cursor=pointer]:
                - /url: "#address"
                - generic [ref=e83]: "03"
                - generic [ref=e84]: Проверяйте адрес каждый раз
            - listitem [ref=e85]:
              - link "04 Отправьте указанную сумму" [ref=e86] [cursor=pointer]:
                - /url: "#amount"
                - generic [ref=e87]: "04"
                - generic [ref=e88]: Отправьте указанную сумму
            - listitem [ref=e89]:
              - link "05 Что дальше" [ref=e90] [cursor=pointer]:
                - /url: "#after"
                - generic [ref=e91]: "05"
                - generic [ref=e92]: Что дальше
            - listitem [ref=e93]:
              - link "06 Безопасность" [ref=e94] [cursor=pointer]:
                - /url: "#safety"
                - generic [ref=e95]: "06"
                - generic [ref=e96]: Безопасность
        - generic [ref=e97]:
          - region "Что понадобится" [ref=e98]:
            - paragraph [aria-hidden] [ref=e99]: "01"
            - heading "Что понадобится" [level=2] [ref=e100]:
              - generic [ref=e101]: Что
              - generic [ref=e103]: понадобится
            - list [ref=e106]:
              - listitem [ref=e107]:
                - heading "Кошелёк с USDT" [level=3] [ref=e112]
                - paragraph [ref=e113]: Любой кошелёк или биржа, которые умеют отправлять USDT, например Trust Wallet, Binance или OKX.
              - listitem [ref=e114]:
                - heading "Около десяти минут" [level=3] [ref=e119]
                - paragraph [ref=e120]: Проверить расчёт, отправить и подождать несколько минут подтверждения сети.
              - listitem [ref=e121]:
                - heading "Где вы живёте" [level=3] [ref=e126]
                - paragraph [ref=e127]: Для наличных — адрес в Куте или Денпасаре. Для банка или кошелька — реквизиты счёта.
          - region "USDT ходит по сетям" [ref=e128]:
            - paragraph [aria-hidden] [ref=e129]: "02"
            - heading "USDT ходит по сетям" [level=2] [ref=e130]:
              - generic [ref=e131]: USDT
              - generic [ref=e133]: ходит
              - generic [ref=e135]: по
              - generic [ref=e137]: сетям
            - generic [ref=e139]:
              - paragraph [ref=e140]: "Один и тот же USDT может идти по разным сетям, как посылка по разным дорогам. Ваш кошелёк и адрес LocaX должны быть на одной дороге. Попробуйте:"
              - generic [ref=e141]:
                - generic [ref=e142]:
                  - generic [ref=e143]:
                    - paragraph [ref=e144]: Ваш кошелёк отправляет через
                    - radiogroup "Ваш кошелёк отправляет через" [ref=e145]:
                      - radio "TRON (TRC-20)" [checked] [ref=e146]:
                        - text: TRON
                        - generic [ref=e148]: (TRC-20)
                      - radio "BNB Smart Chain (BEP-20)" [ref=e149]:
                        - text: BNB Smart Chain
                        - generic [ref=e150]: (BEP-20)
                      - radio "Ethereum (ERC-20)" [ref=e151]:
                        - text: Ethereum
                        - generic [ref=e152]: (ERC-20)
                  - generic [ref=e153]:
                    - paragraph [ref=e154]: Адрес LocaX в сети
                    - radiogroup "Адрес LocaX в сети" [ref=e155]:
                      - radio "TRON (TRC-20)" [checked] [ref=e156]:
                        - text: TRON
                        - generic [ref=e158]: (TRC-20)
                      - radio "BNB Smart Chain (BEP-20)" [ref=e159]:
                        - text: BNB Smart Chain
                        - generic [ref=e160]: (BEP-20)
                - generic [aria-hidden] [ref=e161]:
                  - generic [ref=e162]: W
                  - generic [ref=e164]: LX
                - status [ref=e165]:
                  - generic [ref=e169]: Сеть одна и та же. USDT дойдёт.
                - paragraph [ref=e170]: На странице заказа сеть указана рядом с адресом. Выберите в кошельке именно её.
          - region "Проверяйте адрес каждый раз" [ref=e171]:
            - paragraph [aria-hidden] [ref=e172]: "03"
            - heading "Проверяйте адрес каждый раз" [level=2] [ref=e173]:
              - generic [ref=e174]: Проверяйте
              - generic [ref=e176]: адрес
              - generic [ref=e178]: каждый
              - generic [ref=e180]: раз
            - generic [ref=e182]:
              - paragraph [ref=e183]: Некоторые вирусы подменяют скопированный адрес похожим. Сравните начало, середину и конец перед отправкой.
              - generic [ref=e184]:
                - generic [ref=e185]:
                  - generic [ref=e186]:
                    - paragraph [ref=e187]:
                      - generic [ref=e188]: Адрес на странице заказа
                      - generic [ref=e189]: Пример, не отправляйте
                    - paragraph [aria-hidden] [ref=e190]: TQ7nExampLeLocaXAddrDoNotSendXy4Ws
                  - generic [ref=e191]:
                    - paragraph [ref=e192]:
                      - generic [ref=e193]: Адрес, который вы вставили
                      - generic [ref=e194]: Пример, не отправляйте
                    - paragraph [aria-hidden] [ref=e195]: TQ7nExampLeLocaXAbdrDoNotSendXy4Ws
                - button "Сравнить" [ref=e196]
                - status [ref=e197]
          - region "Отправьте указанную сумму" [ref=e198]:
            - paragraph [aria-hidden] [ref=e199]: "04"
            - heading "Отправьте указанную сумму" [level=2] [ref=e200]:
              - generic [ref=e201]: Отправьте
              - generic [ref=e203]: указанную
              - generic [ref=e205]: сумму
            - generic [ref=e212]:
              - paragraph [ref=e213]: Отправьте ровно столько USDT, сколько указано в заказе, до окончания таймера.
              - paragraph [ref=e214]: Расчёт действует ограниченное время. Если время вышло, создайте новый заказ, а не отправляйте.
              - paragraph [ref=e215]: Кошелёк добавит свою комиссию сети сверху. Её платите вы, сети.
          - region "Что дальше" [ref=e216]:
            - paragraph [aria-hidden] [ref=e217]: "05"
            - heading "Что дальше" [level=2] [ref=e218]:
              - generic [ref=e219]: Что
              - generic [ref=e221]: дальше
            - generic [ref=e223]:
              - paragraph [ref=e224]: "Каждый перевод проверяет человек, затем выплачивает. Писем и сообщений нет: страница заказа обновляется сама."
              - list [ref=e225]:
                - listitem [ref=e227]:
                  - generic [aria-hidden] [ref=e228]: "1"
                  - paragraph [ref=e229]: Мы видим ваш перевод
                - listitem [ref=e230]:
                  - generic [aria-hidden] [ref=e231]: "2"
                  - paragraph [ref=e232]: Проверяем его и ваши данные
                - listitem [ref=e233]:
                  - generic [aria-hidden] [ref=e234]: "3"
                  - paragraph [ref=e235]: Выплачиваем рупии
              - link "Отследить заказ →" [ref=e236] [cursor=pointer]:
                - /url: /ru/track
          - region "Безопасность" [ref=e237]:
            - paragraph [aria-hidden] [ref=e238]: "06"
            - heading "Безопасность" [level=2] [ref=e239]
            - list [ref=e243]:
              - listitem [ref=e244]:
                - heading "Мы не пишем первыми" [level=3] [ref=e250]
                - paragraph [ref=e251]: Никто из LocaX не свяжется с вами с новым адресом или выгодным предложением.
              - listitem [ref=e252]:
                - heading "Никому не сообщайте фразу восстановления" [level=3] [ref=e257]
                - paragraph [ref=e258]: Она не нужна, чтобы выплатить вам рупии. Кто её просит — хочет забрать ваши деньги.
              - listitem [ref=e259]:
                - heading "Только ваша страница заказа" [level=3] [ref=e264]
                - paragraph [ref=e265]: Отправляйте только на адрес из заказа, который вы создали на этом сайте.
      - generic [ref=e267]:
        - heading "Готовы? Посмотрите, сколько получите" [level=2] [ref=e268]:
          - generic [ref=e269]: Готовы?
          - generic [ref=e271]: Посмотрите,
          - generic [ref=e273]: сколько
          - generic [ref=e275]: получите
        - paragraph [ref=e277]: Калькулятор показывает все комиссии до того, как вы что-либо подтвердите.
        - generic [ref=e278]:
          - link "Калькулятор" [ref=e280] [cursor=pointer]:
            - /url: /ru#calculator
          - link "Отследить заказ" [ref=e281] [cursor=pointer]:
            - /url: /ru/track
  - contentinfo [ref=e282]:
    - generic [ref=e284]:
      - paragraph [ref=e285]: USDT в рупии для путешественников по Индонезии.
      - navigation "Разделы" [ref=e286]:
        - heading "Разделы" [level=2] [ref=e287]
        - list [ref=e288]:
          - listitem [ref=e289]:
            - link "Гид" [ref=e290] [cursor=pointer]:
              - /url: /ru/guide
          - listitem [ref=e291]:
            - link "Отследить заказ" [ref=e292] [cursor=pointer]:
              - /url: /ru/track
      - navigation "Документы" [ref=e293]:
        - heading "Документы" [level=2] [ref=e294]
        - list [ref=e295]:
          - listitem [ref=e296]:
            - link "Условия обслуживания" [ref=e297] [cursor=pointer]:
              - /url: /ru/terms
          - listitem [ref=e298]:
            - link "Политика конфиденциальности" [ref=e299] [cursor=pointer]:
              - /url: /ru/privacy
          - listitem [ref=e300]:
            - link "Уведомление о рисках" [ref=e301] [cursor=pointer]:
              - /url: /ru/risk-disclosure
    - generic [ref=e302]:
      - paragraph [ref=e303]: LocaX находится в разработке и пока не принимает заявки. Криптоактивы волатильны и несут риски. Ничто на этом сайте не является финансовой консультацией.
      - paragraph [ref=e304]: © 2026 LocaX. Все права защищены.
    - generic [aria-hidden] [ref=e305]:
      - generic [ref=e306]: L
      - generic [ref=e308]: o
      - generic [ref=e310]: c
      - generic [ref=e312]: a
      - generic [ref=e314]: X
  - button "Open Next.js Dev Tools" [ref=e321] [cursor=pointer]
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