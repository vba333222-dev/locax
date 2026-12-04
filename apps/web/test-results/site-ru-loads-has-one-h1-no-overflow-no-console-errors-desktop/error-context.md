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
      - list [ref=e17]:
        - listitem [ref=e18]:
          - link "Как это работает" [ref=e19] [cursor=pointer]:
            - /url: /ru#route
        - listitem [ref=e21]:
          - link "Гид" [ref=e22] [cursor=pointer]:
            - /url: /ru/guide
        - listitem [ref=e24]:
          - link "Отследить заказ" [ref=e25] [cursor=pointer]:
            - /url: /ru/track
        - listitem [ref=e27]:
          - link "Вопросы" [ref=e28] [cursor=pointer]:
            - /url: /ru#faq
      - generic [ref=e30]:
        - generic [ref=e31]:
          - link "English" [ref=e32] [cursor=pointer]:
            - /url: /en
            - generic [ref=e33]: EN
          - link "Русский" [ref=e34] [cursor=pointer]:
            - /url: /ru
            - generic [ref=e36]: RU
          - link "中文" [ref=e37] [cursor=pointer]:
            - /url: /zh
            - generic [ref=e38]: 中
          - link "日本語" [ref=e39] [cursor=pointer]:
            - /url: /ja
            - generic [ref=e40]: 日
        - link "Калькулятор" [ref=e42] [cursor=pointer]:
          - /url: /ru#calculator
  - main [ref=e45]:
    - generic [ref=e46]:
      - generic [ref=e48]:
        - generic [ref=e49]:
          - heading "Обменяйте USDT на рупии. Наличные в Куту и Денпасар." [level=1] [ref=e50]:
            - generic [ref=e51]:
              - generic [ref=e52]: Обменяйте
              - generic [ref=e54]: USDT
              - generic [ref=e56]: на
              - generic [ref=e58]: рупии.
            - generic [ref=e60]:
              - generic [ref=e61]: Наличные
              - generic [ref=e63]: в
              - generic [ref=e65]: Куту
              - generic [ref=e67]: и
              - generic [ref=e69]: Денпасар.
          - paragraph [ref=e71]: "Прозрачный обмен USDT на рупии для путешественников: наличные доставляются туда, где вы живёте, в отдельных районах Бали."
        - region "Калькулятор обмена" [ref=e73]:
          - generic [ref=e74]:
            - heading "Калькулятор обмена" [level=2] [ref=e75]
            - generic [ref=e76]: Демо-курс, не рыночный
          - generic [ref=e78]:
            - generic [ref=e79]:
              - generic [ref=e80]: Вы отправляете
              - generic [ref=e81]:
                - textbox "Вы отправляете" [ref=e82]: "1000"
                - generic [ref=e83]: USDT
              - paragraph [ref=e84]: Минимум 20 · Максимум 5 000 USDT
            - generic [ref=e85]:
              - paragraph [ref=e86]: Вы получите (примерно)
              - paragraph [ref=e87]:
                - generic [ref=e88]:
                  - generic [ref=e89]: Rp16 137 000
                  - generic [aria-hidden] [ref=e90]:
                    - generic [ref=e91]: R
                    - generic [ref=e92]: p
                    - generic [ref=e93]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e94]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e96]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e97]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e98]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e100]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e101]: 0 1 2 3 4 5 6 7 8 9
                    - generic [ref=e102]: 0 1 2 3 4 5 6 7 8 9
                - generic [ref=e103]: IDR
              - list [ref=e109]:
                - listitem [ref=e110]:
                  - generic [ref=e112]: Выплата (примерно)
                  - generic [ref=e113]: 97,8%
                - listitem [ref=e114]:
                  - generic [ref=e116]: Комиссия сервиса
                  - generic [ref=e117]: 2,0%
                - listitem [ref=e118]:
                  - generic [ref=e120]: Комиссия сети
                  - generic [ref=e121]: 0,2%
            - generic [ref=e122]:
              - generic [ref=e123]:
                - generic [ref=e124]:
                  - generic [ref=e125]: Сеть
                  - combobox "Сеть" [ref=e127] [cursor=pointer]:
                    - option "TRON (TRC-20)" [selected]
                    - option "BNB Smart Chain (BEP-20)"
                  - paragraph [ref=e128]: Блокчейн, в котором вы отправите USDT. Выберите ту же сеть, что и в вашем кошельке.
                - link "Впервые с USDT? Гид за 5 минут" [ref=e129] [cursor=pointer]:
                  - /url: /ru/guide
              - generic [ref=e130]:
                - paragraph [ref=e131]: Способ получения
                - radiogroup "Способ получения" [ref=e132]:
                  - radio "Наличные курьером" [checked] [ref=e133]
                  - radio "Банковский перевод" [ref=e135]
                  - radio "Эл. кошелёк" [ref=e136]
            - generic [ref=e137]:
              - paragraph [ref=e138]: Район доставки
              - radiogroup "Район доставки" [ref=e139]:
                - radio "Кута Rp50 000" [checked] [ref=e140]:
                  - generic [ref=e145]:
                    - generic [ref=e146]: Кута
                    - generic [ref=e147]: Rp50 000
                - radio "Денпасар Rp60 000" [ref=e148]:
                  - generic [ref=e152]:
                    - generic [ref=e153]: Денпасар
                    - generic [ref=e154]: Rp60 000
            - generic [ref=e155]:
              - paragraph [ref=e156]: Приём заявок ещё не открыт. Это предварительный расчёт.
              - link "Что будет дальше" [ref=e157] [cursor=pointer]:
                - /url: "#route"
      - generic [ref=e160]:
        - generic [ref=e161]:
          - paragraph [aria-hidden] [ref=e162]: "01"
          - heading "Все комиссии на экране до вашего согласия" [level=2] [ref=e163]:
            - generic [ref=e164]: Все
            - generic [ref=e166]: комиссии
            - generic [ref=e168]: на
            - generic [ref=e170]: экране
            - generic [ref=e172]: до
            - generic [ref=e174]: вашего
            - generic [ref=e176]: согласия
          - paragraph [ref=e178]: За доставку наличных взимается курьерский сбор, он зависит от района.
          - generic [ref=e179]:
            - generic [ref=e180]: Демо-курс, не рыночный
            - paragraph [ref=e182]: Комиссия сервиса вычитается из суммы после конвертации. Доступность способов получения может меняться.
            - paragraph [ref=e183]: Этот курс — заглушка только для предварительного просмотра. Рыночные курсы будут подключены в следующей версии.
        - generic [ref=e184]:
          - heading "Расчёт" [level=3] [ref=e185]
          - generic [ref=e187]:
            - generic [ref=e188]:
              - term [ref=e189]:
                - text: Курс USDT/IDR
                - generic [ref=e190]: 1 USDT
              - definition [ref=e191]: Rp16 500
            - generic [ref=e192]:
              - term [ref=e193]:
                - text: Сумма после конвертации
                - generic [ref=e194]: 1 000 USDT × Rp16 500
              - definition [ref=e195]: Rp16 500 000
            - generic [ref=e196]:
              - term [ref=e197]: Комиссия сервиса (2%)
              - definition [ref=e198]: −Rp330 000
            - generic [ref=e199]:
              - term [ref=e200]:
                - text: Комиссия сети (TRC-20)
                - generic [ref=e201]: 2 USDT
              - definition [ref=e202]: −Rp33 000
            - generic [ref=e204]:
              - term [ref=e205]: Выплата (примерно)
              - definition [ref=e206]: Rp16 137 000
            - generic [ref=e207]:
              - term [ref=e208]:
                - text: Доставка курьером (Кута)
                - generic [ref=e209]: Оплачивается отдельно от выплаты.
              - definition [ref=e210]: Rp50 000
      - generic [ref=e212]:
        - generic [ref=e213]:
          - paragraph [aria-hidden] [ref=e214]: "02"
          - generic [ref=e215]:
            - heading "Как это работает" [level=2] [ref=e216]:
              - generic [ref=e217]: Как
              - generic [ref=e219]: это
              - generic [ref=e221]: работает
            - paragraph [ref=e223]: Четыре шага от USDT в кошельке до рупий у вас в руках.
        - list [ref=e228]:
          - listitem [ref=e229]:
            - generic [aria-hidden] [ref=e230]: "01"
            - heading "Введите сумму в USDT" [level=3] [ref=e231]
            - paragraph [ref=e232]: Укажите, сколько хотите обменять, и выберите способ получения.
          - listitem [ref=e233]:
            - generic [aria-hidden] [ref=e234]: "02"
            - heading "Проверьте курс и комиссии" [level=3] [ref=e235]
            - paragraph [ref=e236]: До подтверждения вы видите курс, комиссию сервиса, комиссию сети и доставку отдельными строками.
          - listitem [ref=e237]:
            - generic [aria-hidden] [ref=e238]: "03"
            - heading "Отправьте USDT в выбранной сети" [level=3] [ref=e239]
            - paragraph [ref=e240]: Используйте адрес и сеть, указанные в вашей заявке. Сеть должна совпадать в точности.
          - listitem [ref=e241]:
            - generic [aria-hidden] [ref=e242]: "04"
            - heading "Получите рупии" [level=3] [ref=e243]
            - paragraph [ref=e244]: После проверки перевода мы выплачиваем наличными через курьера, на банковский счёт или эл. кошелёк.
      - generic [ref=e246]:
        - paragraph [aria-hidden] [ref=e247]: "03"
        - generic [ref=e248]:
          - heading "Районы доставки наличных на Бали" [level=2] [ref=e249]:
            - generic [ref=e250]: Районы
            - generic [ref=e252]: доставки
            - generic [ref=e254]: наличных
            - generic [ref=e256]: на
            - generic [ref=e258]: Бали
          - paragraph [ref=e260]: Планируемые районы. Заказы пока не принимаются.
        - generic [ref=e262]:
          - article [ref=e264]:
            - heading "Кута" [level=3] [ref=e266]
            - paragraph [ref=e274]: Оживлённый пляж рядом с аэропортом, много магазинов и ночной жизни.
            - generic [ref=e275]:
              - generic [ref=e276]:
                - term [ref=e277]: Стоимость курьера (примерно)
                - definition [ref=e278]: Rp50 000
              - generic [ref=e279]:
                - term [ref=e280]: Срок (примерно)
                - definition [ref=e281]: 2–4 часа
            - generic [ref=e282]:
              - generic [ref=e283]: Запланировано
              - button "Выбрать этот район" [pressed] [ref=e285]
          - article [ref=e287]:
            - heading "Денпасар" [level=3] [ref=e289]
            - paragraph [ref=e297]: Столица Бали с местными рынками и обычной городской жизнью.
            - generic [ref=e298]:
              - generic [ref=e299]:
                - term [ref=e300]: Стоимость курьера (примерно)
                - definition [ref=e301]: Rp60 000
              - generic [ref=e302]:
                - term [ref=e303]: Срок (примерно)
                - definition [ref=e304]: 2–4 часа
            - generic [ref=e305]:
              - generic [ref=e306]: Запланировано
              - button "Выбрать этот район" [ref=e308]
        - paragraph [ref=e309]: Значения приведены для примера. Стоимость, сроки и доступность устанавливает оператор и может менять без уведомления. Сроки доставки — оценочные, не гарантированные.
      - generic [ref=e311]:
        - generic [ref=e312]:
          - paragraph [aria-hidden] [ref=e313]: "04"
          - heading "Частые вопросы" [level=2] [ref=e314]:
            - generic [ref=e315]: Частые
            - generic [ref=e317]: вопросы
          - paragraph [ref=e319]: Короткие ответы на вопросы, которые путешественники задают чаще всего.
          - link "Впервые с USDT? Гид за 5 минут" [ref=e320] [cursor=pointer]:
            - /url: /ru/guide
        - generic [ref=e321]:
          - group [ref=e322]:
            - generic "Что такое USDT?" [ref=e323] [cursor=pointer]
          - group [ref=e326]:
            - generic "Какие блокчейн-сети поддерживаются?" [ref=e327] [cursor=pointer]
          - group [ref=e330]:
            - generic "Что будет, если отправить USDT не в той сети?" [ref=e331] [cursor=pointer]
          - group [ref=e334]:
            - generic "Что такое gas fee?" [ref=e335] [cursor=pointer]
          - group [ref=e338]:
            - generic "Можно ли обменять без индонезийского банковского счёта?" [ref=e339] [cursor=pointer]
          - group [ref=e342]:
            - generic "Сколько времени занимает обмен?" [ref=e343] [cursor=pointer]
      - generic [ref=e347]:
        - heading "Хотите увидеть свои цифры?" [level=2] [ref=e348]:
          - generic [ref=e349]: Хотите
          - generic [ref=e351]: увидеть
          - generic [ref=e353]: свои
          - generic [ref=e355]: цифры?
        - paragraph [ref=e357]: Рассчитайте обмен в калькуляторе со всеми комиссиями.
        - generic [ref=e358]:
          - link "Калькулятор" [ref=e360] [cursor=pointer]:
            - /url: "#calculator"
          - link "Впервые с USDT? Прочитайте гид" [ref=e361] [cursor=pointer]:
            - /url: /ru/guide
  - contentinfo [ref=e362]:
    - generic [ref=e364]:
      - paragraph [ref=e365]: USDT в рупии для путешественников по Индонезии.
      - navigation "Разделы" [ref=e366]:
        - heading "Разделы" [level=2] [ref=e367]
        - list [ref=e368]:
          - listitem [ref=e369]:
            - link "Гид" [ref=e370] [cursor=pointer]:
              - /url: /ru/guide
          - listitem [ref=e371]:
            - link "Отследить заказ" [ref=e372] [cursor=pointer]:
              - /url: /ru/track
      - navigation "Документы" [ref=e373]:
        - heading "Документы" [level=2] [ref=e374]
        - list [ref=e375]:
          - listitem [ref=e376]:
            - link "Условия обслуживания" [ref=e377] [cursor=pointer]:
              - /url: /ru/terms
          - listitem [ref=e378]:
            - link "Политика конфиденциальности" [ref=e379] [cursor=pointer]:
              - /url: /ru/privacy
          - listitem [ref=e380]:
            - link "Уведомление о рисках" [ref=e381] [cursor=pointer]:
              - /url: /ru/risk-disclosure
    - generic [ref=e382]:
      - paragraph [ref=e383]: LocaX находится в разработке и пока не принимает заявки. Криптоактивы волатильны и несут риски. Ничто на этом сайте не является финансовой консультацией.
      - paragraph [ref=e384]: © 2026 LocaX. Все права защищены.
    - generic [aria-hidden] [ref=e385]:
      - generic [ref=e386]: L
      - generic [ref=e388]: o
      - generic [ref=e390]: c
      - generic [ref=e392]: a
      - generic [ref=e394]: X
  - button "Open Next.js Dev Tools" [ref=e401] [cursor=pointer]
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