# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: site.spec.ts >> pages load without console errors or CSP violations
- Location: e2e/site.spec.ts:205:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 12

- Array []
+ Array [
+   "console: eval() is not supported in this environment. If this page was served with a `Content-Security-Policy` header, make sure that `unsafe-eval` is included. React requires eval() in development mode for various debugging features like reconstructing callstacks from a different environment.
+ React will never use eval() in production mode",
+   "console: eval() is not supported in this environment. If this page was served with a `Content-Security-Policy` header, make sure that `unsafe-eval` is included. React requires eval() in development mode for various debugging features like reconstructing callstacks from a different environment.
+ React will never use eval() in production mode",
+   "console: eval() is not supported in this environment. If this page was served with a `Content-Security-Policy` header, make sure that `unsafe-eval` is included. React requires eval() in development mode for various debugging features like reconstructing callstacks from a different environment.
+ React will never use eval() in production mode",
+   "console: eval() is not supported in this environment. If this page was served with a `Content-Security-Policy` header, make sure that `unsafe-eval` is included. React requires eval() in development mode for various debugging features like reconstructing callstacks from a different environment.
+ React will never use eval() in production mode",
+   "console: eval() is not supported in this environment. If this page was served with a `Content-Security-Policy` header, make sure that `unsafe-eval` is included. React requires eval() in development mode for various debugging features like reconstructing callstacks from a different environment.
+ React will never use eval() in production mode",
+ ]
```

# Page snapshot

```yaml
- generic [active] [ref=f4e1]:
  - link "Skip to content" [ref=f4e2] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=f4e3]:
    - navigation "Main" [ref=f4e6]:
      - link "LocaX home" [ref=f4e8] [cursor=pointer]:
        - /url: /en
        - generic [ref=f4e9]: LocaX
      - list [ref=f4e17]:
        - listitem [ref=f4e18]:
          - link "How It Works" [ref=f4e19] [cursor=pointer]:
            - /url: /en#route
        - listitem [ref=f4e21]:
          - link "Guide" [ref=f4e22] [cursor=pointer]:
            - /url: /en/guide
        - listitem [ref=f4e24]:
          - link "Track order" [ref=f4e25] [cursor=pointer]:
            - /url: /en/track
        - listitem [ref=f4e27]:
          - link "FAQ" [ref=f4e28] [cursor=pointer]:
            - /url: /en#faq
      - generic [ref=f4e30]:
        - generic [ref=f4e31]:
          - link "English" [ref=f4e32] [cursor=pointer]:
            - /url: /en/terms
            - generic [ref=f4e34]: EN
          - link "Русский" [ref=f4e35] [cursor=pointer]:
            - /url: /ru/terms
            - generic [ref=f4e36]: RU
          - link "中文" [ref=f4e37] [cursor=pointer]:
            - /url: /zh/terms
            - generic [ref=f4e38]: 中
          - link "日本語" [ref=f4e39] [cursor=pointer]:
            - /url: /ja/terms
            - generic [ref=f4e40]: 日
        - link "Try Calculator" [ref=f4e42] [cursor=pointer]:
          - /url: /en#calculator
  - main [ref=f4e45]:
    - generic [ref=f4e47]:
      - generic [ref=f4e48]:
        - heading "Terms of Service" [level=1] [ref=f4e49]:
          - generic [ref=f4e50]: Terms
          - generic [ref=f4e52]: of
          - generic [ref=f4e54]: Service
        - paragraph [ref=f4e56]: Template text, pending review by qualified legal counsel. Not final.
      - generic [ref=f4e58]:
        - navigation "Terms of Service" [ref=f4e60]:
          - list [ref=f4e61]:
            - listitem [ref=f4e62]:
              - link "1. The service" [ref=f4e64] [cursor=pointer]:
                - /url: "#s0"
            - listitem [ref=f4e65]:
              - link "2. Quotes and fees" [ref=f4e66] [cursor=pointer]:
                - /url: "#s1"
            - listitem [ref=f4e67]:
              - link "3. Sending funds" [ref=f4e68] [cursor=pointer]:
                - /url: "#s2"
            - listitem [ref=f4e69]:
              - link "4. Verification and review" [ref=f4e70] [cursor=pointer]:
                - /url: "#s3"
            - listitem [ref=f4e71]:
              - link "5. Limitation" [ref=f4e72] [cursor=pointer]:
                - /url: "#s4"
            - listitem [ref=f4e73]:
              - link "6. Changes" [ref=f4e74] [cursor=pointer]:
                - /url: "#s5"
        - generic [ref=f4e75]:
          - region "1. The service" [ref=f4e76]:
            - heading "1. The service" [level=2] [ref=f4e77]
            - paragraph [ref=f4e78]: LocaX offers conversion of USDT you own into Indonesian Rupiah, paid out by the methods shown at checkout.
            - paragraph [ref=f4e79]: The service is not available to everyone, and availability can change at any time.
          - region "2. Quotes and fees" [ref=f4e80]:
            - heading "2. Quotes and fees" [level=2] [ref=f4e81]
            - paragraph [ref=f4e82]: Each order shows a rate, a service fee, a network fee and, where applicable, a courier fee as separate lines.
            - paragraph [ref=f4e83]: A quote is valid for the period shown. If it expires, a new quote is needed.
          - region "3. Sending funds" [ref=f4e84]:
            - heading "3. Sending funds" [level=2] [ref=f4e85]
            - paragraph [ref=f4e86]: You are responsible for sending the correct amount, on the correct network, to the address shown for your order.
            - paragraph [ref=f4e87]: Funds sent to a wrong address or network may be lost.
          - region "4. Verification and review" [ref=f4e88]:
            - heading "4. Verification and review" [level=2] [ref=f4e89]
            - paragraph [ref=f4e90]: We verify deposits before any payout. Orders may be held for review and identity checks may be required.
            - paragraph [ref=f4e91]: We may refuse or cancel an order where required by law or for risk reasons.
          - region "5. Limitation" [ref=f4e92]:
            - heading "5. Limitation" [level=2] [ref=f4e93]
            - paragraph [ref=f4e94]: To the extent allowed by law, LocaX is not liable for losses caused by blockchain delays, market movement, or events outside its control.
          - region "6. Changes" [ref=f4e95]:
            - heading "6. Changes" [level=2] [ref=f4e96]
            - paragraph [ref=f4e97]: These terms may be updated. The version shown on this page applies.
  - contentinfo [ref=f4e98]:
    - generic [ref=f4e100]:
      - paragraph [ref=f4e101]: USDT to Rupiah for travelers in Indonesia.
      - navigation "Explore" [ref=f4e102]:
        - heading "Explore" [level=2] [ref=f4e103]
        - list [ref=f4e104]:
          - listitem [ref=f4e105]:
            - link "Guide" [ref=f4e106] [cursor=pointer]:
              - /url: /en/guide
          - listitem [ref=f4e107]:
            - link "Track order" [ref=f4e108] [cursor=pointer]:
              - /url: /en/track
      - navigation "Legal" [ref=f4e109]:
        - heading "Legal" [level=2] [ref=f4e110]
        - list [ref=f4e111]:
          - listitem [ref=f4e112]:
            - link "Terms of Service" [ref=f4e113] [cursor=pointer]:
              - /url: /en/terms
          - listitem [ref=f4e114]:
            - link "Privacy Policy" [ref=f4e115] [cursor=pointer]:
              - /url: /en/privacy
          - listitem [ref=f4e116]:
            - link "Risk Disclosure" [ref=f4e117] [cursor=pointer]:
              - /url: /en/risk-disclosure
    - generic [ref=f4e118]:
      - paragraph [ref=f4e119]: LocaX is in development and is not yet accepting orders. Crypto assets are volatile and carry risk. Nothing on this site is financial advice.
      - paragraph [ref=f4e120]: © 2026 LocaX. All rights reserved.
    - generic [aria-hidden] [ref=f4e121]:
      - generic [ref=f4e122]: L
      - generic [ref=f4e124]: o
      - generic [ref=f4e126]: c
      - generic [ref=f4e128]: a
      - generic [ref=f4e130]: X
  - generic [ref=f4e136] [cursor=pointer]:
    - button "Open Next.js Dev Tools" [ref=f4e137]
    - generic [ref=f4e141]:
      - button "Open issues overlay" [ref=f4e142]:
        - generic [ref=f4e143]:
          - generic [aria-hidden] [ref=f4e144]: "0"
          - generic [ref=f4e145]: "1"
        - generic [ref=f4e146]: Issue
      - button "Collapse issues badge" [ref=f4e147]
  - alert [ref=f4e150]
```

# Test source

```ts
  113 |   // the drawn strips must show the same digits as the text
  114 |   await expect.poll(() => calc.locator(".roll-digit").evaluateAll((els) => els.map((e) => Math.round(-new DOMMatrix(getComputedStyle(e, "::before").transform).m42 / e.clientHeight)).join(""))).toBe("1584000");
  115 | });
  116 | 
  117 | test("one page: every section is addressable and only Kuta and Denpasar are served", async ({ page }) => {
  118 |   await page.goto("/en");
  119 |   for (const id of ["calculator", "fees", "route", "exits", "faq"]) await expect(page.locator(`#${id}`)).toHaveCount(1);
  120 |   await expect(page.locator("#exits article")).toHaveCount(2);
  121 |   await expect(page.locator("#exits")).toContainText("Kuta");
  122 |   await expect(page.locator("#exits")).toContainText("Denpasar");
  123 |   await expect(page.locator("body")).not.toContainText(/Canggu|Seminyak|Ubud|Uluwatu|Sanur/);
  124 | });
  125 | 
  126 | test("Russian decimal comma is not read as a bigger amount", async ({ page }) => {
  127 |   await page.goto("/ru");
  128 |   const input = page.getByRole("region", { name: "Калькулятор обмена" }).getByLabel("Вы отправляете");
  129 |   await input.fill("100,5");
  130 |   await expect(input).toHaveValue("100,5");
  131 |   // 100.5 x 16,500, not 1005 x 16,500
  132 |   await expect(page.getByText(/^Rp1\s5\d\d\s\d{3}$/).first()).toBeVisible();
  133 | });
  134 | 
  135 | test("language switch keeps the page and updates copy", async ({ page, isMobile }) => {
  136 |   await page.goto("/en/terms");
  137 |   if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  138 |   await page.getByRole("link", { name: "日本語" }).first().click();
  139 |   await expect(page).toHaveURL(/\/ja\/terms$/);
  140 |   await expect(page.getByRole("heading", { level: 1 })).toHaveText("利用規約");
  141 |   await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  142 | });
  143 | 
  144 | test("mobile menu opens, traps nothing behind it, closes with Escape", async ({ page, isMobile }) => {
  145 |   test.skip(!isMobile, "mobile only");
  146 |   await page.goto("/en");
  147 |   await page.getByRole("button", { name: "Open menu" }).click();
  148 |   const menu = page.getByRole("dialog", { name: "Menu" });
  149 |   await expect(menu).toBeVisible();
  150 |   await expect(menu.getByRole("link", { name: "Guide" })).toBeVisible();
  151 |   await expect(menu.getByRole("link", { name: "Track order" })).toBeVisible();
  152 |   // "visible" is not enough: the menu once rendered clipped to the 64px header
  153 |   expect((await menu.boundingBox())!.height).toBe(page.viewportSize()!.height);
  154 |   await page.keyboard.press("Escape");
  155 |   await expect(menu).toBeHidden();
  156 | });
  157 | 
  158 | test("FAQ items expand", async ({ page }) => {
  159 |   await page.goto("/en", { waitUntil: "load" });
  160 |   const first = page.locator("#faq details").first();
  161 |   await first.locator("summary").click();
  162 |   await expect(first).toHaveAttribute("open", "");
  163 |   await expect(page.locator("#faq details")).toHaveCount(6);
  164 | });
  165 | 
  166 | test("closed ordering is not advertised as open", async ({ page }) => {
  167 |   await page.goto("/en");
  168 |   const body = page.locator("body");
  169 |   await expect(body).toContainText("Planned area");
  170 |   await expect(body).toContainText("Orders are not open yet");
  171 |   await expect(body).not.toContainText(/Accepting orders|Live exchange rates|Track your order online/);
  172 | });
  173 | 
  174 | test("copy never claims licensing, approval or instant delivery", async ({ page }) => {
  175 |   test.setTimeout(120_000); // opens every page in every language
  176 |   const banned = /licensed by|ojk[- ]approved|approved by|government[- ]approved|official indonesian|instant(ly)?\b|guaranteed (delivery|speed)/i;
  177 |   for (const locale of locales) {
  178 |     for (const p of paths) {
  179 |       await page.goto(`/${locale}${p}`, { waitUntil: "domcontentloaded" });
  180 |       const text = await page.locator("body").innerText();
  181 |       expect(text, `${locale}${p}`).not.toMatch(banned);
  182 |     }
  183 |   }
  184 | });
  185 | 
  186 | test("robots, sitemap and open graph image are served", async ({ request }) => {
  187 |   const robots = await request.get("/robots.txt");
  188 |   expect(robots.status()).toBe(200);
  189 |   expect(await robots.text()).toContain("Disallow: /admin");
  190 |   const sitemap = await request.get("/sitemap.xml");
  191 |   const xml = await sitemap.text();
  192 |   expect(xml).toContain("/ja/terms");
  193 |   expect(xml).not.toContain("/faq");
  194 |   const og = await request.get("/en/opengraph-image");
  195 |   expect(og.headers()["content-type"]).toContain("image/png");
  196 | });
  197 | 
  198 | test("logos and favicon are served locally", async ({ request }) => {
  199 |   for (const f of ["/brand/logo.svg", "/brand/logo-dark.svg", "/brand/icon.svg", "/icon.svg"]) {
  200 |     const r = await request.get(f);
  201 |     expect(r.status(), f).toBe(200);
  202 |   }
  203 | });
  204 | 
  205 | test("pages load without console errors or CSP violations", async ({ page }) => {
  206 |   const problems: string[] = [];
  207 |   page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
  208 |   page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  209 |   for (const path of ["/en", "/ru", "/zh", "/ja", "/en/terms"]) {
  210 |     await page.goto(path);
  211 |     await page.waitForLoadState("networkidle");
  212 |   }
> 213 |   expect(problems).toEqual([]);
      |                    ^ Error: expect(received).toEqual(expected) // deep equality
  214 | });
  215 | 
  216 | test.describe("track order", () => {
  217 |   const REF = "LX-7K2M9-QX4TP";
  218 |   const field = (page: import("@playwright/test").Page) => page.getByLabel("Order reference");
  219 | 
  220 |   test("typing is normalised into the reference format", async ({ page }) => {
  221 |     await page.goto("/en/track");
  222 |     await expect(page.getByRole("heading", { level: 1 })).toHaveText("Track your order");
  223 |     await field(page).pressSequentially("lx7k2m9qx4tp");
  224 |     await expect(field(page)).toHaveValue(REF);
  225 |   });
  226 | 
  227 |   test("pasting an order link fills the reference", async ({ page }) => {
  228 |     await page.goto("/en/track");
  229 |     await field(page).focus();
  230 |     await page.evaluate((text) => {
  231 |       const dt = new DataTransfer();
  232 |       dt.setData("text/plain", text);
  233 |       document.activeElement!.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
  234 |     }, `https://example.com/en/order/${REF}?x=1`);
  235 |     await expect(field(page)).toHaveValue(REF);
  236 |   });
  237 | 
  238 |   test("an unknown reference stays on the page with a message", async ({ page }) => {
  239 |     await page.route("**/api/orders/*", (r) => r.fulfill({ status: 404, json: { error: "NOT_FOUND" } }));
  240 |     await page.goto("/en/track");
  241 |     await field(page).fill(REF);
  242 |     await page.getByRole("button", { name: "Track order" }).click();
  243 |     await expect(page.getByText("No order with this reference")).toBeVisible();
  244 |     await expect(page).toHaveURL(/\/en\/track$/);
  245 |   });
  246 | 
  247 |   test("too many tries says so and stays", async ({ page }) => {
  248 |     await page.route("**/api/orders/*", (r) => r.fulfill({ status: 429, json: { error: "RATE_LIMITED" } }));
  249 |     await page.goto("/en/track");
  250 |     await field(page).fill(REF);
  251 |     await page.getByRole("button", { name: "Track order" }).click();
  252 |     await expect(page.getByText("Too many tries")).toBeVisible();
  253 |     await expect(page).toHaveURL(/\/en\/track$/);
  254 |   });
  255 | 
  256 |   test("a found order opens its status page", async ({ page }) => {
  257 |     await page.route("**/api/orders/*", (r) => r.fulfill({ status: 200, json: { reference: REF, status: "PENDING_DEPOSIT" } }));
  258 |     await page.goto("/en/track");
  259 |     await field(page).fill(REF);
  260 |     await page.getByRole("button", { name: "Track order" }).click();
  261 |     await expect(page).toHaveURL(new RegExp(`/en/order/${REF}$`));
  262 |   });
  263 | 
  264 |   test("orders on this device can be removed", async ({ page }) => {
  265 |     await page.addInitScript((ref) => {
  266 |       if (sessionStorage.getItem("seeded")) return;
  267 |       sessionStorage.setItem("seeded", "1");
  268 |       localStorage.setItem("locax.orders", JSON.stringify([{ reference: ref, createdAt: Date.now() }]));
  269 |     }, REF);
  270 |     await page.route("**/api/orders/*", (r) => r.fulfill({ status: 404, json: { error: "NOT_FOUND" } }));
  271 |     await page.goto("/en/track");
  272 |     const list = page.getByRole("region", { name: "Orders on this device" });
  273 |     await expect(list.getByRole("link", { name: new RegExp(REF) })).toBeVisible();
  274 |     await list.getByRole("button", { name: `Remove ${REF} from this device` }).click();
  275 |     await expect(list.getByText("Orders you create on this device will appear here.")).toBeVisible();
  276 |     await page.reload();
  277 |     await expect(list.getByText("Orders you create on this device will appear here.")).toBeVisible();
  278 |   });
  279 | });
  280 | 
  281 | test.describe("beginner guide", () => {
  282 |   test("has six chapters and a contents rail", async ({ page }) => {
  283 |     await page.goto("/en/guide");
  284 |     await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your first exchange, step by step");
  285 |     for (const id of ["need", "networks", "address", "amount", "after", "safety"]) await expect(page.locator(`section#${id}`)).toHaveCount(1);
  286 |   });
  287 | 
  288 |   test("the network matcher works by keyboard and announces the result", async ({ page }) => {
  289 |     await page.goto("/en/guide");
  290 |     const matcher = page.getByTestId("network-matcher");
  291 |     const result = matcher.getByRole("status");
  292 |     await expect(result).toHaveText("Same network. Your USDT arrives.");
  293 |     const wallet = matcher.getByRole("radiogroup", { name: "Your wallet sends on" });
  294 |     await wallet.getByRole("radio", { checked: true }).focus();
  295 |     await page.keyboard.press("ArrowRight");
  296 |     await expect(result).toHaveText("Different networks. Money sent this way can be lost for good.");
  297 |     await page.keyboard.press("ArrowLeft");
  298 |     await expect(result).toHaveText("Same network. Your USDT arrives.");
  299 |   });
  300 | 
  301 |   test("the address check finds the swapped character; the example cannot be selected", async ({ page }) => {
  302 |     await page.goto("/en/guide");
  303 |     const check = page.getByTestId("address-check");
  304 |     await check.getByRole("button", { name: "Compare" }).click();
  305 |     await expect(check.getByRole("status")).toContainText("One character in the middle is different");
  306 |     const select = await check.getByTestId("example-address").first().evaluate((el) => getComputedStyle(el).userSelect);
  307 |     expect(select).toBe("none");
  308 |   });
  309 | });
  310 | 
  311 | test("guide and track are reachable from the footer and the sitemap", async ({ page, request }) => {
  312 |   await page.goto("/en/terms");
  313 |   const footer = page.locator("footer");
```