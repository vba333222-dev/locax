# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: site.spec.ts >> ru/privacy loads, has one h1, no overflow, no console errors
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
    - generic [ref=e21]:
      - generic [ref=e22]:
        - heading "Политика конфиденциальности" [level=1] [ref=e23]:
          - generic [ref=e24]: Политика
          - generic [ref=e26]: конфиденциальности
        - paragraph [ref=e28]: Шаблонный текст, ожидает проверки квалифицированным юристом. Не окончательный.
      - generic [ref=e31]:
        - region "1. Какие данные мы собираем" [ref=e32]:
          - heading "1. Какие данные мы собираем" [level=2] [ref=e33]
          - paragraph [ref=e34]: Контактные данные, данные заявки, платёжные реквизиты и, где требуется, сведения для подтверждения личности.
        - region "2. Зачем мы их собираем" [ref=e35]:
          - heading "2. Зачем мы их собираем" [level=2] [ref=e36]
          - paragraph [ref=e37]: Чтобы обрабатывать заявки, производить выплаты, предотвращать мошенничество и выполнять требования закона.
        - region "3. Передача данных" [ref=e38]:
          - heading "3. Передача данных" [level=2] [ref=e39]
          - paragraph [ref=e40]: Мы передаём данные только поставщикам услуг, необходимых для работы сервиса (например, курьерам), и органам власти, когда этого требует закон.
        - region "4. Хранение" [ref=e41]:
          - heading "4. Хранение" [level=2] [ref=e42]
          - paragraph [ref=e43]: Мы храним записи в течение срока, установленного законом, после чего удаляем или обезличиваем их.
        - region "5. Ваши права" [ref=e44]:
          - heading "5. Ваши права" [level=2] [ref=e45]
          - paragraph [ref=e46]: Вы можете запросить доступ к своим данным, их исправление или удаление с учётом обязательных сроков хранения. Напишите через страницу контактов.
        - region "6. Безопасность" [ref=e47]:
          - heading "6. Безопасность" [level=2] [ref=e48]
          - paragraph [ref=e49]: Мы применяем технические и организационные меры защиты данных. Мы никогда не просим сид-фразу или приватные ключи.
  - contentinfo [ref=e50]:
    - generic [ref=e52]:
      - paragraph [ref=e53]: USDT в рупии для путешественников по Индонезии.
      - navigation "Разделы" [ref=e54]:
        - heading "Разделы" [level=2] [ref=e55]
        - list [ref=e56]:
          - listitem [ref=e57]:
            - link "Гид" [ref=e58] [cursor=pointer]:
              - /url: /ru/guide
          - listitem [ref=e59]:
            - link "Отследить заказ" [ref=e60] [cursor=pointer]:
              - /url: /ru/track
      - navigation "Документы" [ref=e61]:
        - heading "Документы" [level=2] [ref=e62]
        - list [ref=e63]:
          - listitem [ref=e64]:
            - link "Условия обслуживания" [ref=e65] [cursor=pointer]:
              - /url: /ru/terms
          - listitem [ref=e66]:
            - link "Политика конфиденциальности" [ref=e67] [cursor=pointer]:
              - /url: /ru/privacy
          - listitem [ref=e68]:
            - link "Уведомление о рисках" [ref=e69] [cursor=pointer]:
              - /url: /ru/risk-disclosure
    - generic [ref=e70]:
      - paragraph [ref=e71]: LocaX находится в разработке и пока не принимает заявки. Криптоактивы волатильны и несут риски. Ничто на этом сайте не является финансовой консультацией.
      - paragraph [ref=e72]: © 2026 LocaX. Все права защищены.
    - generic [aria-hidden] [ref=e73]:
      - generic [ref=e74]: L
      - generic [ref=e76]: o
      - generic [ref=e78]: c
      - generic [ref=e80]: a
      - generic [ref=e82]: X
  - generic [ref=e88] [cursor=pointer]:
    - button "Open Next.js Dev Tools" [ref=e89]
    - generic [ref=e93]:
      - button "Open issues overlay" [ref=e94]:
        - generic [ref=e95]:
          - generic [aria-hidden] [ref=e96]: "-1"
          - generic [ref=e97]: "0"
      - button "Collapse issues badge" [ref=e98]
  - alert [ref=e101]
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