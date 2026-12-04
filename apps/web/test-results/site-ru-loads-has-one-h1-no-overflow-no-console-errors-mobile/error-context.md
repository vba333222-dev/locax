# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: site.spec.ts >> ru/ loads, has one h1, no overflow, no console errors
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
        - generic [ref=e23]:
          - heading "Обменяйте USDT на рупии. Наличные в Куту и Денпасар." [level=1] [ref=e24]:
            - generic [ref=e25]:
              - generic [ref=e26]: Обменяйте
              - generic [ref=e28]: USDT
              - generic [ref=e30]: на
              - generic [ref=e32]: рупии.
            - generic [ref=e34]:
              - generic [ref=e35]: Наличные
              - generic [ref=e37]: в
              - generic [ref=e39]: Куту
              - generic [ref=e41]: и
              - generic [ref=e43]: Денпасар.
          - paragraph [ref=e45]: "Прозрачный обмен USDT на рупии для путешественников: наличные доставляются туда, где вы живёте, в отдельных районах Бали."
        - region "Калькулятор обмена" [ref=e47]:
          - generic [ref=e48]:
            - heading "Калькулятор обмена" [level=2] [ref=e49]
            - generic [ref=e50]: Демо-курс, не рыночный
          - generic [ref=e52]:
            - generic [ref=e53]:
              - generic [ref=e54]: Вы отправляете
              - generic [ref=e55]:
                - textbox "Вы отправляете" [ref=e56]: "1000"
                - generic [ref=e57]: USDT
              - paragraph [ref=e58]: Минимум 20 · Максимум 5 000 USDT
            - generic [ref=e59]:
              - paragraph [ref=e60]: Вы получите (примерно)
              - paragraph [ref=e61]:
                - generic [ref=e62]:
                  - generic [ref=e63]: Rp16 137 000
                  - generic [aria-hidden] [ref=e64]:
                    - generic [ref=e65]: R
                    - generic [ref=e66]: p
                    - generic [ref=e67]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e68]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e70]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e71]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e72]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e74]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e75]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e76]: 0 1 2 3 4 5 6 7 8 9
                - generic [ref=e77]: IDR
              - list [ref=e83]:
                - listitem [ref=e84]:
                  - generic [ref=e86]: Выплата (примерно)
                  - generic [ref=e87]: 97,8%
                - listitem [ref=e88]:
                  - generic [ref=e90]: Комиссия сервиса
                  - generic [ref=e91]: 2,0%
                - listitem [ref=e92]:
                  - generic [ref=e94]: Комиссия сети
                  - generic [ref=e95]: 0,2%
            - generic [ref=e96]:
              - paragraph [ref=e97]: Приём заявок ещё не открыт. Это предварительный расчёт.
              - link "Что будет дальше" [ref=e98] [cursor=pointer]:
                - /url: "#route"
            - generic [ref=e99]:
              - generic [ref=e100]:
                - generic [ref=e101]:
                  - generic [ref=e102]: Сеть
                  - combobox "Сеть" [ref=e104] [cursor=pointer]:
                    - option "TRON (TRC-20)" [selected]
                    - option "BNB Smart Chain (BEP-20)"
                  - paragraph [ref=e105]: Блокчейн, в котором вы отправите USDT. Выберите ту же сеть, что и в вашем кошельке.
                - link "Впервые с USDT? Гид за 5 минут" [ref=e106] [cursor=pointer]:
                  - /url: /ru/guide
              - generic [ref=e107]:
                - paragraph [ref=e108]: Способ получения
                - radiogroup "Способ получения" [ref=e109]:
                  - radio "Наличные курьером" [checked] [ref=e110]
                  - radio "Банковский перевод" [ref=e112]
                  - radio "Эл. кошелёк" [ref=e113]
            - generic [ref=e114]:
              - paragraph [ref=e115]: Район доставки
              - radiogroup "Район доставки" [ref=e116]:
                - radio "Кута Rp50 000" [checked] [ref=e117]:
                  - generic [ref=e122]:
                    - generic [ref=e123]: Кута
                    - generic [ref=e124]: Rp50 000
                - radio "Денпасар Rp60 000" [ref=e125]:
                  - generic [ref=e129]:
                    - generic [ref=e130]: Денпасар
                    - generic [ref=e131]: Rp60 000
      - generic [ref=e133]:
        - generic [ref=e134]:
          - paragraph [aria-hidden] [ref=e135]: "01"
          - heading "Все комиссии на экране до вашего согласия" [level=2] [ref=e136]:
            - generic [ref=e137]: Все
            - generic [ref=e139]: комиссии
            - generic [ref=e141]: на
            - generic [ref=e143]: экране
            - generic [ref=e145]: до
            - generic [ref=e147]: вашего
            - generic [ref=e149]: согласия
          - paragraph [ref=e151]: За доставку наличных взимается курьерский сбор, он зависит от района.
          - generic [ref=e152]:
            - generic [ref=e153]: Демо-курс, не рыночный
            - paragraph [ref=e155]: Комиссия сервиса вычитается из суммы после конвертации. Доступность способов получения может меняться.
            - paragraph [ref=e156]: Этот курс — заглушка только для предварительного просмотра. Рыночные курсы будут подключены в следующей версии.
        - generic [ref=e157]:
          - heading "Расчёт" [level=3] [ref=e158]
          - generic [ref=e159]:
            - generic [ref=e160]:
              - term [ref=e161]:
                - text: Курс USDT/IDR
                - generic [ref=e162]: 1 USDT
              - definition [ref=e163]: Rp16 500
            - generic [ref=e164]:
              - term [ref=e165]:
                - text: Сумма после конвертации
                - generic [ref=e166]: 1 000 USDT × Rp16 500
              - definition [ref=e167]: Rp16 500 000
            - generic [ref=e168]:
              - term [ref=e169]: Комиссия сервиса (2%)
              - definition [ref=e170]: −Rp330 000
            - generic [ref=e171]:
              - term [ref=e172]:
                - text: Комиссия сети (TRC-20)
                - generic [ref=e173]: 2 USDT
              - definition [ref=e174]: −Rp33 000
            - generic [ref=e176]:
              - term [ref=e177]: Выплата (примерно)
              - definition [ref=e178]: Rp16 137 000
            - generic [ref=e179]:
              - term [ref=e180]:
                - text: Доставка курьером (Кута)
                - generic [ref=e181]: Оплачивается отдельно от выплаты.
              - definition [ref=e182]: Rp50 000
      - generic [ref=e184]:
        - generic [ref=e185]:
          - paragraph [aria-hidden] [ref=e186]: "02"
          - generic [ref=e187]:
            - heading "Как это работает" [level=2] [ref=e188]:
              - generic [ref=e189]: Как
              - generic [ref=e191]: это
              - generic [ref=e193]: работает
            - paragraph [ref=e195]: Четыре шага от USDT в кошельке до рупий у вас в руках.
        - list [ref=e197]:
          - listitem [ref=e198]:
            - generic [aria-hidden] [ref=e199]: "01"
            - heading "Введите сумму в USDT" [level=3] [ref=e200]
            - paragraph [ref=e201]: Укажите, сколько хотите обменять, и выберите способ получения.
          - listitem [ref=e202]:
            - generic [aria-hidden] [ref=e203]: "02"
            - heading "Проверьте курс и комиссии" [level=3] [ref=e204]
            - paragraph [ref=e205]: До подтверждения вы видите курс, комиссию сервиса, комиссию сети и доставку отдельными строками.
          - listitem [ref=e206]:
            - generic [aria-hidden] [ref=e207]: "03"
            - heading "Отправьте USDT в выбранной сети" [level=3] [ref=e208]
            - paragraph [ref=e209]: Используйте адрес и сеть, указанные в вашей заявке. Сеть должна совпадать в точности.
          - listitem [ref=e210]:
            - generic [aria-hidden] [ref=e211]: "04"
            - heading "Получите рупии" [level=3] [ref=e212]
            - paragraph [ref=e213]: После проверки перевода мы выплачиваем наличными через курьера, на банковский счёт или эл. кошелёк.
      - generic [ref=e215]:
        - paragraph [aria-hidden] [ref=e216]: "03"
        - generic [ref=e217]:
          - heading "Районы доставки наличных на Бали" [level=2] [ref=e218]:
            - generic [ref=e219]: Районы
            - generic [ref=e221]: доставки
            - generic [ref=e223]: наличных
            - generic [ref=e225]: на
            - generic [ref=e227]: Бали
          - paragraph [ref=e229]: Планируемые районы. Заказы пока не принимаются.
        - generic [ref=e231]:
          - article [ref=e233]:
            - heading "Кута" [level=3] [ref=e235]
            - paragraph [ref=e243]: Оживлённый пляж рядом с аэропортом, много магазинов и ночной жизни.
            - generic [ref=e244]:
              - generic [ref=e245]:
                - term [ref=e246]: Стоимость курьера (примерно)
                - definition [ref=e247]: Rp50 000
              - generic [ref=e248]:
                - term [ref=e249]: Срок (примерно)
                - definition [ref=e250]: 2–4 часа
            - generic [ref=e251]:
              - generic [ref=e252]: Запланировано
              - button "Выбрать этот район" [pressed] [ref=e254]
          - article [ref=e256]:
            - heading "Денпасар" [level=3] [ref=e258]
            - paragraph [ref=e266]: Столица Бали с местными рынками и обычной городской жизнью.
            - generic [ref=e267]:
              - generic [ref=e268]:
                - term [ref=e269]: Стоимость курьера (примерно)
                - definition [ref=e270]: Rp60 000
              - generic [ref=e271]:
                - term [ref=e272]: Срок (примерно)
                - definition [ref=e273]: 2–4 часа
            - generic [ref=e274]:
              - generic [ref=e275]: Запланировано
              - button "Выбрать этот район" [ref=e277]
        - paragraph [ref=e278]: Значения приведены для примера. Стоимость, сроки и доступность устанавливает оператор и может менять без уведомления. Сроки доставки — оценочные, не гарантированные.
      - generic [ref=e280]:
        - generic [ref=e281]:
          - paragraph [aria-hidden] [ref=e282]: "04"
          - heading "Частые вопросы" [level=2] [ref=e283]:
            - generic [ref=e284]: Частые
            - generic [ref=e286]: вопросы
          - paragraph [ref=e288]: Короткие ответы на вопросы, которые путешественники задают чаще всего.
          - link "Впервые с USDT? Гид за 5 минут" [ref=e289] [cursor=pointer]:
            - /url: /ru/guide
        - generic [ref=e290]:
          - group [ref=e291]:
            - generic "Что такое USDT?" [ref=e292] [cursor=pointer]
          - group [ref=e295]:
            - generic "Какие блокчейн-сети поддерживаются?" [ref=e296] [cursor=pointer]
          - group [ref=e299]:
            - generic "Что будет, если отправить USDT не в той сети?" [ref=e300] [cursor=pointer]
          - group [ref=e303]:
            - generic "Что такое gas fee?" [ref=e304] [cursor=pointer]
          - group [ref=e307]:
            - generic "Можно ли обменять без индонезийского банковского счёта?" [ref=e308] [cursor=pointer]
          - group [ref=e311]:
            - generic "Сколько времени занимает обмен?" [ref=e312] [cursor=pointer]
      - generic [ref=e316]:
        - heading "Хотите увидеть свои цифры?" [level=2] [ref=e317]:
          - generic [ref=e318]: Хотите
          - generic [ref=e320]: увидеть
          - generic [ref=e322]: свои
          - generic [ref=e324]: цифры?
        - paragraph [ref=e326]: Рассчитайте обмен в калькуляторе со всеми комиссиями.
        - generic [ref=e327]:
          - link "Калькулятор" [ref=e329] [cursor=pointer]:
            - /url: "#calculator"
          - link "Впервые с USDT? Прочитайте гид" [ref=e330] [cursor=pointer]:
            - /url: /ru/guide
  - contentinfo [ref=e331]:
    - generic [ref=e333]:
      - paragraph [ref=e334]: USDT в рупии для путешественников по Индонезии.
      - navigation "Разделы" [ref=e335]:
        - heading "Разделы" [level=2] [ref=e336]
        - list [ref=e337]:
          - listitem [ref=e338]:
            - link "Гид" [ref=e339] [cursor=pointer]:
              - /url: /ru/guide
          - listitem [ref=e340]:
            - link "Отследить заказ" [ref=e341] [cursor=pointer]:
              - /url: /ru/track
      - navigation "Документы" [ref=e342]:
        - heading "Документы" [level=2] [ref=e343]
        - list [ref=e344]:
          - listitem [ref=e345]:
            - link "Условия обслуживания" [ref=e346] [cursor=pointer]:
              - /url: /ru/terms
          - listitem [ref=e347]:
            - link "Политика конфиденциальности" [ref=e348] [cursor=pointer]:
              - /url: /ru/privacy
          - listitem [ref=e349]:
            - link "Уведомление о рисках" [ref=e350] [cursor=pointer]:
              - /url: /ru/risk-disclosure
    - generic [ref=e351]:
      - paragraph [ref=e352]: LocaX находится в разработке и пока не принимает заявки. Криптоактивы волатильны и несут риски. Ничто на этом сайте не является финансовой консультацией.
      - paragraph [ref=e353]: © 2026 LocaX. Все права защищены.
    - generic [aria-hidden] [ref=e354]:
      - generic [ref=e355]: L
      - generic [ref=e357]: o
      - generic [ref=e359]: c
      - generic [ref=e361]: a
      - generic [ref=e363]: X
  - button "Open Next.js Dev Tools" [ref=e370] [cursor=pointer]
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