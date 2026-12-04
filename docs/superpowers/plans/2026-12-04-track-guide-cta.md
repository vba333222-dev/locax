# Track, Guide and CTA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `/[locale]/track` and `/[locale]/guide`, a shared closing `CtaBand`, a mobile sticky CTA on home, nav/footer/sitemap entries, and the PRODUCT.md revision.

**Architecture:** Both pages are server components rendering client islands:
- `TrackForm`, `DeviceOrders` for track;
- `NetworkMatcher`, `AddressCheck`, `GuideRail` for the guide.

They reuse the home motion layer (`Shader fixed`, `Mood`, `SplitText`, `data-reveal`, `Magnetic`, `spring`). Pure logic (reference normalising, the device-orders store) lives in `src/lib/` with vitest tests.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind v4, motion/react, vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-04-track-guide-cta-design.md`

## Global Constraints

- No new dependencies. CSP `'self'`.
- Copy goes into all four dictionaries (`src/i18n/dictionaries/{en,ru,zh,ja}.ts`), same shape (`Dictionary = typeof en`).
- Motion: transform/opacity only. Use tokens `spring`, `--ease-out-expo`, and 200/450/800 ms. Every animation has a reduced-motion path (opacity only or none).
- Reference regex (already used server side): `/^LX-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/`.
- Device store key `locax.orders`, max 10 entries, `{ reference: string; createdAt: number }` only.
- The example address in the guide must fail `isValidTronAddress` and be `select-none`, labelled "Example, do not send".
- Each page has exactly one `h1`, no horizontal overflow and no console errors.

## Review Focus

1. Pasting a reference with spaces/newlines or in lowercase, or a full `https://…/order/LX-…` URL, must yield the clean reference. This is tested in Task 1.
2. When `localStorage` is blocked (Safari private mode, or JSON that won't parse), the track page still works with an empty device list. This is tested in Task 1.
3. When the sticky CTA is open and an input is focused, it must hide and never cover the field. This is tested in Task 6 e2e.
4. With no network enabled (`/api/config` networks `[]`), the network matcher falls back to the demo networks and does not crash. This is tested in Task 4.
5. A 429 from the order API shows the rate-limit message and must not navigate. This is tested in Task 3 e2e (route mocked).

---

### Task 1: Reference normaliser and device-orders store

**Files:**
- Create: `src/lib/reference.ts`, `src/lib/reference.test.ts`, `src/lib/device-orders.ts`, `src/lib/device-orders.test.ts`

**Interfaces:**
- Produces:
  - `REFERENCE: RegExp`
  - `normalizeReference(raw: string): string`. Typing form: uppercase, Crockford look-alikes `I,L→1` and `O→0`, other characters dropped, a leading `LX` re-added. Output is `LX-` plus up to 10 chars, with the dash after 5. Example: `"lx7k2m9q"` → `"LX-7K2M9-Q"`.
  - `extractReference(raw: string): string | null`. Takes pasted text or a URL, finds `LX-?…` and returns the full valid reference or null.
  - `rememberOrder(reference: string, now?: number): void`
  - `listOrders(): DeviceOrder[]`, newest first.
  - `forgetOrder(reference: string): void`
  - `type DeviceOrder = { reference: string; createdAt: number }`

- [ ] **Step 1: Write failing tests**
  - `normalizeReference("lx7k2m9qx4tp") === "LX-7K2M9-QX4TP"`
  - `normalizeReference("LX-7K2O9") === "LX-7K209"`
  - `normalizeReference("i") === "LX-1"`
  - `normalizeReference("") === "LX-"`
  - `extractReference("https://x.io/en/order/LX-7K2M9-QX4TP?a=1") === "LX-7K2M9-QX4TP"`
  - `extractReference("  lx-7k2m9-qx4tp\n") === "LX-7K2M9-QX4TP"`
  - `extractReference("hello") === null`
  - Store tests (use `vi.stubGlobal('localStorage', …)` with a Map-backed fake):
    - dedupes, keeping the newest `createdAt`;
    - caps at 10, dropping the oldest;
    - `forgetOrder` removes;
    - corrupt JSON gives `[]`;
    - a `setItem` that throws does not throw from `rememberOrder`.
- [ ] **Step 2:** Run `npx vitest run src/lib/reference.test.ts src/lib/device-orders.test.ts` and confirm it FAILS (module missing).
- [ ] **Step 3: Implement both modules.** Write the store's `listOrders` so it ignores entries failing `REFERENCE`.
- [ ] **Step 4:** Run the same command and confirm it PASSES.
- [ ] **Step 5:** Commit `feat(web): reference normaliser and device order store`.

### Task 2: CtaBand and its use on home

**Files:**
- Create: `src/components/layout/CtaBand.tsx` (server component)
- Modify: `src/app/[locale]/page.tsx` (replace the closing section)
- Modify: `en/ru/zh/ja.ts` (add `cta.secondaryGuide`)

**Interfaces:**
- Produces: `CtaBand({ locale, title, text, primary: { href: string; label: ReactNode }, secondary?: { href: string; label: string }, size?: "lg" | "sm" })`
  - The section carries `data-glow="1" data-warm="0.75"`, `SplitText as="h2"`, a `Magnetic` primary `ButtonLink`, and a secondary `draw-link`.
  - `size="sm"` uses `py-20` and a smaller headline class.

- [ ] **Step 1:** Extract the closing `<section>` from `page.tsx:121-136` into `CtaBand`. Home passes:
  - primary `#calculator` with `<WhenOpen open={dict.cta.button} closed={dict.nav.tryCalculator}/>`;
  - secondary guide link `localeHref(locale,"/guide")` with label `dict.cta.secondaryGuide`.
  - en label: "New to USDT? Read the guide".
- [ ] **Step 2:** Run `npm run typecheck` and confirm it passes. Then run `npx playwright test e2e/site.spec.ts -g "home"` and confirm the existing home tests pass.
- [ ] **Step 3:** Commit `feat(web): CtaBand, shared closing call to action`.

### Task 3: Track page

**Files:**
- Create: `src/app/[locale]/track/page.tsx`, `src/components/track/TrackForm.tsx`, `src/components/track/DeviceOrders.tsx`
- Modify: dictionaries (new `track` group), `globals.css` (slot styles: `.ref-slot`, `.ref-slot[data-filled]` land keyframe, `.shake`)
- Modify: `src/components/order/OrderForm.tsx:156` (`rememberOrder(body.reference)` before `router.push`)
- Modify: `src/components/order/OrderStatus.tsx` (`rememberOrder(reference)` in `Reference` effect; add a "Track another order" `draw-link` to `/track` under the status card; wrap the reference `<p>` in `<ViewTransition name="order-ref">`)
- Test: `e2e/site.spec.ts` (new `track` describe)

**Interfaces:**
- Consumes: Task 1 (`normalizeReference`, `extractReference`, `REFERENCE`, `listOrders`, `forgetOrder`, `rememberOrder`) and Task 2 (`CtaBand`).
- Dictionary `track` (en):
  ```ts
  track: {
    metaTitle: "Track your order",
    title: "Track your order",
    intro: "Enter the reference from your order page. It starts with LX-.",
    label: "Order reference",
    help: "Format LX-XXXXX-XXXXX. You can paste the whole order link.",
    submit: "Track order",
    checking: "Checking…",
    notFound: "No order with this reference. Check each character and try again.",
    incomplete: "The reference has 10 characters after LX-.",
    rateLimited: "Too many tries. Wait a moment and try again.",
    deviceTitle: "Orders on this device",
    deviceNote: "Kept only in this browser. Anyone using this device can see this list.",
    deviceEmpty: "Orders you create on this device will appear here.",
    remove: "Remove {ref} from this device",
    noLookup: "We can't look up orders by name or contact details.",
    another: "Track another order",
    ctaTitle: "Not ordered yet?",
    ctaText: "See what you'd receive, with every fee shown.",
  }
  ```

- [ ] **Step 1: Write failing e2e tests (en)**
  - `/en/track` has one h1 "Track your order".
  - Typing `lx7k2m9qx4tp` into the label "Order reference" shows the value `LX-7K2M9-QX4TP`.
  - Pasting the order URL fills the same value.
  - Submitting with a route mock of `**/api/orders/*` returning 404 shows the `notFound` text and the URL stays `/en/track`.
  - A 429 mock shows `rateLimited`.
  - A 200 mock navigates to `/en/order/LX-7K2M9-QX4TP`.
  - With `localStorage` seeded with one order, the list shows it, and clicking its remove button empties the list and shows `deviceEmpty`.
- [ ] **Step 2:** Run `npx playwright test -g track` and confirm it FAILS (404 page).
- [ ] **Step 3: Implement the page.**
  - Page: `generateMetadata` uses `track.metaTitle`.
  - Layout: `<Shader fixed/>` + `<Mood/>`, and a section `data-glow="0.45" data-warm="0.5"`. The h1 is `SplitText onLoad`, followed by `TrackForm`, then `DeviceOrders`, then `CtaBand` (primary `localeHref(locale)+"#calculator"`, secondary guide).
- [ ] **Step 4: Implement `TrackForm`.**
  - One `<input id="ref" aria-describedby="ref-help ref-err">`. `onChange` runs `normalizeReference`. `onPaste` runs `extractReference` and falls back to normalise.
  - Ten `aria-hidden` slots render the chars over the visually transparent input text. A newly filled slot gets `data-filled` with the 180 ms rise. When the length jumps more than 1 (paste), set `--i` stagger at 30 ms.
  - Submit:
    - Not valid: show `incomplete`.
    - Otherwise `fetch('/api/orders/'+ref)`:
      - 200: `rememberOrder` then `router.push(localeHref(locale,'/order/'+ref))`;
      - 404: `notFound` plus a `.shake` class for 300 ms;
      - 429: `rateLimited`;
      - other or throw: push anyway.
  - The button is disabled only while checking. It is `Magnetic` and lights up via `data-ready` when valid.
- [ ] **Step 5: Implement `DeviceOrders` (client).**
  - On mount it reads `listOrders()`.
  - For the first 5, when in view (one IntersectionObserver), it fetches status and shows a `Badge` with `dict.orderStatus` status labels.
  - Each row links to the order page and has a remove `button` with `aria-label` from `track.remove`.
  - The list exit uses `AnimatePresence` (height + opacity, 200 ms).
- [ ] **Step 6:** Hook `rememberOrder` into OrderForm/OrderStatus and add the "Track another order" link.
- [ ] **Step 7:** Run `npx playwright test -g track`, `npm run typecheck` and `npx vitest run`, and confirm all PASS.
- [ ] **Step 8:** Commit `feat(web): track order page`.

### Task 4: Guide page

**Files:**
- Create:
  - `src/app/[locale]/guide/page.tsx`
  - `src/components/guide/GuideRail.tsx` (client: scroll-spy rail + mobile progress bar)
  - `src/components/guide/NetworkMatcher.tsx` (client)
  - `src/components/guide/AddressCheck.tsx` (client)
  - `src/components/guide/Chapter.tsx` (server wrapper: `<section id data-glow data-warm>` + index + `SplitText` h2)
- Modify: dictionaries (new `guide` group), `globals.css` (`.match-route`, `.match-break`, `.addr-scan`)
- Test: `e2e/site.spec.ts` (`guide` describe), `src/components/guide/example.test.ts`

**Interfaces:**
- Consumes: `useConfig()` from `src/hooks/useConfig.ts` (networks), `demoPricingConfig` networks as fallback, `radioArrows` from `QuoteProvider`, `Timeline` visuals (copy the markup idea; don't import the status component), `CtaBand`.
- Chapter ids: `need`, `networks`, `address`, `amount`, `after`, `safety`.
- Dictionary `guide` (en), with keys and exact meaning:
  - `metaTitle`, `title` "Your first exchange, step by step", `intro`, `readTime` "5 minute read", `contents` "Contents".
  - `need: { title, items: [{title,text}×3] }`: wallet with USDT / about 10 minutes / where you're staying in Kuta or Denpasar for cash.
  - `networks: { title, text, wallet: "Your wallet sends on", address: "The LocaX address is on", match: "Same network. Your USDT arrives.", mismatch: "Different networks. Money sent this way can be lost for good." }`
  - `address: { title, text, onOrder: "Address on your order page", pasted: "Address you pasted", compare: "Compare", again: "Compare again", found: "One character in the middle is different. Always check the whole address, or use the copy button on your order page.", example: "Example, do not send" }`
  - `amount: { title, text, fee: "Your wallet adds its own network fee on top.", hold: "Your quote holds for a limited time." }`
  - `after: { title, text, steps: [3], track: "Track an order" }`
  - `safety: { title, items: [{title,text}×3] }`: we never message you first / we never ask for your recovery phrase / send only to the address on your own order page.
  - `ctaTitle` "Ready? See what you'll receive", `ctaText`.

- [ ] **Step 1: Write a failing unit test.** In `example.test.ts`, check that `EXAMPLE.order` and `EXAMPLE.pasted` (exported from `AddressCheck.tsx`'s sibling `example.ts`) have length 34, start with `T`, differ in exactly one character at index 15–20, and both fail `isValidTronAddress` (from `@locax/db`; if that import is server-only, inline a base58check in the test).
- [ ] **Step 2: Write failing e2e tests (en)**
  - `/en/guide` has one h1, and 6 sections with the chapter ids.
  - In the matcher, with the keyboard (focus the "Your wallet sends on" radiogroup, ArrowRight), the `role=status` text becomes `mismatch`; pressing ArrowRight on the other group to match gives `match`.
  - Clicking "Compare" eventually shows the `found` text.
  - The example address element has the computed `user-select: none`.
- [ ] **Step 3:** Run `npx playwright test -g guide` and `npx vitest run src/components/guide`, and confirm both FAIL.
- [ ] **Step 4: Implement `example.ts`, `Chapter`, and the page.**
  - Page layout: hero h1 with `SplitText onLoad`, intro and read time. Desktop is a two-column grid: `GuideRail` on the left (sticky `top-28`), chapters on the right. After the chapters comes `CtaBand` (primary home `#calculator`, secondary `/track`).
  - Use `<Shader fixed/>` + `<Mood/>`.
  - Chapter glow/warm values: need 0.5/0.4, networks 0.7/0.55, address 0.35/0.3, amount 0.6/0.7, after 0.45/0.5, safety 0.3/0.35.
  - The `after` chapter's timeline uses the existing `.timeline` CSS, drawn on reveal.
- [ ] **Step 5: Implement `NetworkMatcher`.**
  - Two radiogroups (`Choice`-like buttons with `layoutId` fills `match-wallet`/`match-addr`), defaulting to the same network.
  - An SVG route (`pathLength=1`) between two end dots:
    - match: `stroke-dashoffset` 1→0 in 450 ms with an ember stroke;
    - mismatch: the path splits into two halves, each rotating ±8° and dropping 6 px with opacity → 0.3, plus an error-coloured gap.
  - `<p role="status">` holds the result text.
  - Networks come from `useConfig().networks`; if empty, they come from the demo config.
- [ ] **Step 6: Implement `AddressCheck`.**
  - Two `translate="no"` mono lines, the `example` label and a button.
  - On compare: the first 4 and last 4 chars light up (ember, 150 ms stagger), a scan bar travels across the middle (transform translateX, 900 ms), the different character turns error-red with a short pulse, and `found` appears via `role="status"`.
  - Under reduced motion it goes straight to the end state.
- [ ] **Step 7: Implement `GuideRail`.**
  - Links to the 6 ids, plus an IntersectionObserver (rootMargin `-45% 0px -50% 0px`) for the active one.
  - The active pill uses `layoutId="guide-active"`.
  - Below `lg`, a fixed top bar (under the nav, `top-16`) with `scaleX` from `useScroll({target})` shows the active chapter title.
- [ ] **Step 8:** Rerun both test commands plus typecheck, and confirm all PASS.
- [ ] **Step 9:** Commit `feat(web): beginner guide with network matcher and address check`.

### Task 5: Nav, footer, sitemap, entry links

**Files:**
- Modify:
  - `src/components/layout/Navbar.tsx` (sections → `links`)
  - `Footer.tsx`
  - `src/app/sitemap.ts`
  - `Calculator.tsx` (guide link under Network)
  - `FaqList` intro on home (`page.tsx` FAQ intro gets a guide link)
  - `OrderForm.tsx` (guide link at the network step)
  - dictionaries (`nav.guide` "Guide", `nav.track` "Track order", `footer.explore` "Explore", `calc.guideLink` "New to USDT? Read the 5-minute guide")
  - `e2e/site.spec.ts:150` (the menu now has Guide and Track order; Locations is gone)

**Interfaces:**
- Navbar `links: ReadonlyArray<{ href: string; key: "howItWorks"|"guide"|"track"|"faq"; kind: "hash"|"route" }>` in that order.
  - Active: hash links via the existing observer; route links when `pathname === localeHref(locale, href)` (`aria-current="page"`).
  - One `layoutId="nav-active"` for both.

- [ ] **Step 1:** Update the e2e expectations:
  - the mobile menu shows links "Guide" and "Track order";
  - the footer has links to `/en/guide` and `/en/track`;
  - `/sitemap.xml` contains `/en/guide`.
- [ ] **Step 2:** Run `npx playwright test e2e/site.spec.ts` and confirm the new assertions FAIL.
- [ ] **Step 3:** Implement the nav, footer (second nav column "Explore": Guide, Track order), sitemap (`paths` adds `/guide` priority 0.6 and `/track` 0.4) and the entry links (`draw-link text-sm`).
- [ ] **Step 4:** Rerun the full spec and confirm it PASSES.
- [ ] **Step 5:** Commit `feat(web): guide and track in nav, footer, sitemap and entry points`.

### Task 6: Mobile sticky CTA on home

**Files:**
- Create: `src/components/calculator/StickyCta.tsx` (client, inside `QuoteProvider`)
- Modify: `src/app/[locale]/page.tsx` (render after `<FeeBoard/>`), dictionaries (`calc.stickyContinue` "Continue", `calc.stickySee` "See your rate")
- Test: `e2e/site.spec.ts`

**Interfaces:**
- Consumes: `useQuote()` (`q`, `paused`, `href`, `orderingOpen`, `locale`, `c`) and `formatIdr`.
- Behaviour:
  - Visible when `#calculator` is not intersecting AND the CTA band and footer are not intersecting AND `document.activeElement` is not an input/select/textarea.
  - Label: `q ? `${formatIdr(q.payoutIdr)} · ${stickyContinue}` : stickySee`; the href is `href` if `q`, else `#calculator`.
  - Position: `fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden z-30`.
  - Motion: `AnimatePresence` with y 120%→0 using `spring`; reduced motion is opacity only.

- [ ] **Step 1: Write a failing e2e test** (viewport 390×844, `/en`).
  - The sticky (`data-testid="sticky-cta"`) is hidden at the top.
  - After `#exits` `scrollIntoViewIfNeeded`, it is visible and contains "Rp".
  - After focusing the FAQ… there is no input there, so instead: scroll back to `#calculator`, and the sticky is hidden.
  - At desktop 1280, it is never visible.
- [ ] **Step 2:** Run `npx playwright test -g sticky` and confirm it FAILS.
- [ ] **Step 3:** Implement it (one IntersectionObserver over the three targets, plus `focusin`/`focusout` listeners on document, passive).
- [ ] **Step 4:** Rerun and confirm it PASSES.
- [ ] **Step 5:** Commit `feat(web): mobile sticky call to action on home`.

### Task 7: CTA on legal and 404, docs, full verification, deploy

**Files:**
- Modify:
  - `src/components/layout/LegalPage.tsx` (append `CtaBand size="sm"`)
  - `src/app/[locale]/not-found.tsx` (secondary link to the guide)
  - `apps/web/PRODUCT.md` (the four edits listed in the spec's "PRODUCT.md revision")
  - `apps/web/DESIGN.md` (pages list, CtaBand, sticky CTA, guide demos, track slots)

- [ ] **Step 1:** Implement the CtaBand on legal pages and the 404 link. Apply the PRODUCT.md edits word for word from the spec, and add the DESIGN.md sections.
- [ ] **Step 2:** Run `npm run typecheck && npx vitest run && npx playwright test` in `apps/web` and confirm all pass for all locales.
- [ ] **Step 3:** Browser check of `/en/track`, `/en/guide` and `/en` at 360/768/1440 with reduced motion emulated. Capture console errors (must be none) and screenshots. Run Lighthouse mobile on `/en/guide`: LCP < 2.5 s, CLS < 0.05.
- [ ] **Step 4:** Commit `docs: product and design for guide, track and CTA`.
- [ ] **Step 5:** Deploy to the server with `bash deploy/server/deploy.sh`. Check that `curl -s https://147.79.18.155.sslip.io/en/guide` returns 200 and that `/en/track` returns 200.
