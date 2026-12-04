# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: site.spec.ts >> ru/risk-disclosure loads, has one h1, no overflow, no console errors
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
            - /url: /en/risk-disclosure
            - generic [ref=e33]: EN
          - link "Русский" [ref=e34] [cursor=pointer]:
            - /url: /ru/risk-disclosure
            - generic [ref=e36]: RU
          - link "中文" [ref=e37] [cursor=pointer]:
            - /url: /zh/risk-disclosure
            - generic [ref=e38]: 中
          - link "日本語" [ref=e39] [cursor=pointer]:
            - /url: /ja/risk-disclosure
            - generic [ref=e40]: 日
        - link "Калькулятор" [ref=e42] [cursor=pointer]:
          - /url: /ru#calculator
  - main [ref=e45]:
    - generic [ref=e47]:
      - generic [ref=e48]:
        - heading "Уведомление о рисках" [level=1] [ref=e49]:
          - generic [ref=e50]: Уведомление
          - generic [ref=e52]: о
          - generic [ref=e54]: рисках
        - paragraph [ref=e56]: Шаблонный текст, ожидает проверки квалифицированным юристом. Не окончательный.
      - generic [ref=e58]:
        - navigation "Уведомление о рисках" [ref=e60]:
          - list [ref=e61]:
            - listitem [ref=e62]:
              - link "Рыночный риск" [ref=e64] [cursor=pointer]:
                - /url: "#s0"
            - listitem [ref=e65]:
              - link "Сетевой риск" [ref=e66] [cursor=pointer]:
                - /url: "#s1"
            - listitem [ref=e67]:
              - link "Риск расчёта" [ref=e68] [cursor=pointer]:
                - /url: "#s2"
            - listitem [ref=e69]:
              - link "Риск сервиса" [ref=e70] [cursor=pointer]:
                - /url: "#s3"
            - listitem [ref=e71]:
              - link "Риск доставки" [ref=e72] [cursor=pointer]:
                - /url: "#s4"
            - listitem [ref=e73]:
              - link "Регуляторный риск" [ref=e74] [cursor=pointer]:
                - /url: "#s5"
            - listitem [ref=e75]:
              - link "Не является консультацией" [ref=e76] [cursor=pointer]:
                - /url: "#s6"
        - generic [ref=e77]:
          - region "Рыночный риск" [ref=e78]:
            - heading "Рыночный риск" [level=2] [ref=e79]
            - paragraph [ref=e80]: Цены криптоактивов и курс USDT/IDR могут быстро меняться. USDT может торговаться не по одному доллару США.
          - region "Сетевой риск" [ref=e81]:
            - heading "Сетевой риск" [level=2] [ref=e82]
            - paragraph [ref=e83]: Переводы в блокчейне, как правило, необратимы. Отправка не в той сети или на неверный адрес может означать безвозвратную потерю.
          - region "Риск расчёта" [ref=e84]:
            - heading "Риск расчёта" [level=2] [ref=e85]
            - paragraph [ref=e86]: Расчёт действует ограниченное время. Поздние переводы могут пересчитываться или проверяться.
          - region "Риск сервиса" [ref=e87]:
            - heading "Риск сервиса" [level=2] [ref=e88]
            - paragraph [ref=e89]: Сервис может быть приостановлен или ограничен, в том числе при отсутствии рыночных данных. Сроки доставки оценочные.
          - region "Риск доставки" [ref=e90]:
            - heading "Риск доставки" [level=2] [ref=e91]
            - paragraph [ref=e92]: Доставка наличных зависит от курьеров и местных условий. Она может задерживаться или быть недоступной.
          - region "Регуляторный риск" [ref=e93]:
            - heading "Регуляторный риск" [level=2] [ref=e94]
            - paragraph [ref=e95]: Правила для криптоактивов в Индонезии могут измениться и повлиять на этот сервис.
          - region "Не является консультацией" [ref=e96]:
            - heading "Не является консультацией" [level=2] [ref=e97]
            - paragraph [ref=e98]: LocaX — сервис обмена. USDT не представлен здесь как средство оплаты товаров и услуг в Индонезии. Ничто здесь не является финансовой, юридической или налоговой консультацией.
  - contentinfo [ref=e99]:
    - generic [ref=e101]:
      - paragraph [ref=e102]: USDT в рупии для путешественников по Индонезии.
      - navigation "Разделы" [ref=e103]:
        - heading "Разделы" [level=2] [ref=e104]
        - list [ref=e105]:
          - listitem [ref=e106]:
            - link "Гид" [ref=e107] [cursor=pointer]:
              - /url: /ru/guide
          - listitem [ref=e108]:
            - link "Отследить заказ" [ref=e109] [cursor=pointer]:
              - /url: /ru/track
      - navigation "Документы" [ref=e110]:
        - heading "Документы" [level=2] [ref=e111]
        - list [ref=e112]:
          - listitem [ref=e113]:
            - link "Условия обслуживания" [ref=e114] [cursor=pointer]:
              - /url: /ru/terms
          - listitem [ref=e115]:
            - link "Политика конфиденциальности" [ref=e116] [cursor=pointer]:
              - /url: /ru/privacy
          - listitem [ref=e117]:
            - link "Уведомление о рисках" [ref=e118] [cursor=pointer]:
              - /url: /ru/risk-disclosure
    - generic [ref=e119]:
      - paragraph [ref=e120]: LocaX находится в разработке и пока не принимает заявки. Криптоактивы волатильны и несут риски. Ничто на этом сайте не является финансовой консультацией.
      - paragraph [ref=e121]: © 2026 LocaX. Все права защищены.
    - generic [aria-hidden] [ref=e122]:
      - generic [ref=e123]: L
      - generic [ref=e125]: o
      - generic [ref=e127]: c
      - generic [ref=e129]: a
      - generic [ref=e131]: X
  - button "Open Next.js Dev Tools" [ref=e138] [cursor=pointer]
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