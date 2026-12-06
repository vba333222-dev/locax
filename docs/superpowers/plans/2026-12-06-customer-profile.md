# Customer Profile (living member card) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Signed-in customers edit name, WhatsApp/Telegram contact and country on a live member card at the top of `/account`; the order form is prefilled from it; staff see it in Admin; the balance can be hidden; the Privacy Policy says what it is for.

**Architecture:** Validation lives once in a pure module `packages/db/src/profile.ts` (exported as `@locax/db/profile` so client code can import it without pulling in drizzle/pg). Four nullable columns on `customers`. `GET /api/account` returns the profile; `PATCH /api/account/profile` saves it. The card is a client component on the existing account page that autosaves per field.

**Tech Stack:** Next.js (app router), Drizzle + Postgres (PGlite in tests), Vitest, zod, Clerk (auth only), existing `components/motion` helpers. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-06-customer-profile-design.md`

## Global Constraints

- Every profile field optional; no Save button; no completion percentage or nag.
- Name: trimmed, 2–80 chars. WhatsApp: `+` and 8–15 digits after stripping spaces/dashes/parentheses; a number starting `08` is stored as `+628…`. Telegram: `@username` (5–32 of `[A-Za-z0-9_]`, stored with `@`) or a phone as above. Country: ISO 3166-1 alpha-2, stored upper case. Channel and contact are set together or both null.
- Autosave ~800 ms after typing stops and on blur; one request in flight per field.
- Strings in all four dictionaries (en, ru, zh, ja). Readable text ≥ 14 px, AA contrast, 44 px targets, motion off under `prefers-reduced-motion`.
- Profile data is never sent to merchants or third parties; nothing is messaged to customers.
- Balance hide/show: default shown, remembered in `localStorage` key `locax.hideBalance`, hidden text `Rp ••••••`.

## Review Focus

1. A customer types fast, then navigates away: the last value must still be saved (flush on blur and on `pagehide`). → Task 5 test of `createAutosaver().flush()`.
2. Switching channel WhatsApp → Telegram with a phone-number contact: must stay valid (Telegram accepts phones) and not be wiped. → Task 1 test.
3. Clearing a field (empty input) must store `null`, not fail validation. → Task 1 and Task 3 tests.
4. Order form: a profile arriving after the customer already typed must not overwrite their typing. → Task 7 test of `prefillFrom` merge.
5. Admin name search with `%`/`_` in the query must not match everything. → Task 2 test.

---

### Task 1: Profile validation module

**Files:**
- Create: `packages/db/src/profile.ts`
- Create: `packages/db/src/profile.test.ts`
- Modify: `packages/db/package.json` (exports: add `"./profile": "./src/profile.ts"`)
- Modify: `packages/db/src/index.ts` (add `export * from "./profile";`)

**Interfaces:**
- Produces:
  - `type ContactChannel = "whatsapp" | "telegram"`
  - `type Profile = { fullName: string | null; contactChannel: ContactChannel | null; contact: string | null; country: string | null }`
  - `type ProfileField = "fullName" | "contact" | "country"`
  - `const COUNTRY_CODES: readonly string[]` (all ISO 3166-1 alpha-2 codes, upper case)
  - `parseProfile(input: unknown): { ok: true; patch: Partial<Profile> } | { ok: false; fields: ProfileField[] }` — only keys present in input appear in `patch`; `""` and `null` mean clear.

- [ ] **Step 1: Write the failing tests** (`describe("parseProfile")`)
  - `{ fullName: "  Sarah Mitchell " }` → `patch.fullName === "Sarah Mitchell"`; `"S"` and 81 chars → `fields: ["fullName"]`; `""` → `patch.fullName === null`.
  - `{ contactChannel: "whatsapp", contact: "+61 412-345-890" }` → `contact "+61412345890"`; `"0812 3456 789"` → `"+628123456789"`; `"12345"` → `fields: ["contact"]`.
  - `{ contactChannel: "telegram", contact: "sarah_bali" }` → `"@sarah_bali"`; `"@abc"` → error; `"+61412345890"` → accepted as is.
  - `{ contactChannel: "whatsapp" }` without `contact` → `fields: ["contact"]`; `{ contactChannel: null, contact: null }` → both null.
  - `{ country: "au" }` → `"AU"`; `"XX"` → `fields: ["country"]`; `COUNTRY_CODES` includes `"ID"`, `"AU"`, length ≥ 249.
  - Several bad fields → all listed. Unknown keys ignored. Non-object input → `fields` of every field.
- [ ] **Step 2: Run** `npm run test -w packages/db -- profile` → FAIL (module missing).
- [ ] **Step 3: Implement `parseProfile` and `COUNTRY_CODES`** in `profile.ts`, pure TypeScript, no imports.
- [ ] **Step 4: Run** the same command → PASS.
- [ ] **Step 5: Commit** `feat(db): customer profile validation`

### Task 2: Columns, save, admin reads

**Files:**
- Modify: `packages/db/src/schema.ts` (`customers`: `fullName text full_name`, `contactChannel text contact_channel`, `contact text`, `country text`, `profileUpdatedAt timestamptz profile_updated_at`, all nullable)
- Create: `packages/db/drizzle/0009_*.sql` via `npm run generate -w packages/db`
- Modify: `packages/db/src/balance.ts` (`updateCustomerProfile`, `listCustomers`, `getCustomer`)
- Test: `packages/db/src/balance.test.ts`

**Interfaces:**
- Consumes: `parseProfile`, `Profile` (Task 1)
- Produces:
  - `updateCustomerProfile(db: Db, customerId: string, input: unknown): Promise<Profile>` — throws an error with `code: "INVALID_INPUT"` and `fields: ProfileField[]` on bad input; writes only given fields plus `profileUpdatedAt`.
  - `getCustomerProfile(db: Db, customerId: string): Promise<Profile>`
  - `listCustomers` and `getCustomer` rows also carry `fullName, contactChannel, contact, country` (and `getCustomer` `profileUpdatedAt`); `listCustomers(db, q)` matches `q` against email **or** full name, escaping `%_\`.

- [ ] **Step 1: Write failing tests** (`describe("profile")`): save name then contact: both kept (partial update); invalid country → rejects with `fields: ["country"]`, nothing written; `listCustomers(db, "mitch")` finds "Sarah Mitchell"; `listCustomers(db, "%")` finds nobody when no name/email contains `%`.
- [ ] **Step 2: Run** `npm run test -w packages/db -- balance` → FAIL.
- [ ] **Step 3: Add columns, generate migration 0009, implement the three functions.** Check the generated SQL is only `ALTER TABLE customers ADD COLUMN …` ×5.
- [ ] **Step 4: Run** `npm run test -w packages/db` → all PASS.
- [ ] **Step 5: Commit** `feat(db): customer profile columns and save`

### Task 3: Account API

**Files:**
- Modify: `apps/web/src/app/api/account/route.ts` (add `profile` from `getCustomerProfile`)
- Create: `apps/web/src/app/api/account/profile/route.ts` (`PATCH`)
- Modify: `apps/web/src/components/account/useAccount.ts` (`AccountData.profile: Profile`)
- Test: `apps/web/src/app/api/account/account.test.ts`

**Interfaces:**
- Consumes: `updateCustomerProfile`, `getCustomerProfile`, `Profile` (Task 2; import the type from `@locax/db/profile` in client files)
- Produces: `PATCH /api/account/profile` → 200 `Profile`; 400 `{ error: "INVALID_INPUT", detail: { fields: ProfileField[] } }`; 401 signed out; 403 cross-site; 404 accounts off; 429 over `allow(\`profile:${id}\`, 60)`. Same guard order as `withdrawals/route.ts`.

- [ ] **Step 1: Write failing tests**: GET returns `profile` with nulls for a new customer; PATCH `{ fullName: "Sarah Mitchell" }` → 200, then GET shows it; PATCH `{ country: "XX" }` → 400 with `fields: ["country"]`; PATCH `{ fullName: "" }` → `fullName: null`; signed out → 401; missing `origin` header → 403.
- [ ] **Step 2: Run** `npm run test -w apps/web -- account` → FAIL.
- [ ] **Step 3: Implement** the route and the GET change.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(api): customer profile read and save`

### Task 4: Display helpers

**Files:**
- Create: `apps/web/src/components/account/profile-view.ts`
- Test: `apps/web/src/components/account/profile-view.test.ts`

**Interfaces:**
- Produces:
  - `flagOf(code: string | null): string` — regional-indicator emoji, `""` for null.
  - `countryOptions(locale: Locale): { code: string; name: string; flag: string }[]` — from `COUNTRY_CODES`, names via `Intl.DisplayNames(locale, { type: "region" })`, sorted by name with `localeCompare(locale)`.
  - `maskContact(channel: ContactChannel | null, contact: string | null): string` — phone: keep `+` + first 5 digits and last 3, middle as `••`; Telegram handles unmasked.

- [ ] **Step 1: Failing tests**: `flagOf("AU") === "🇦🇺"`; `countryOptions("en")` contains `{ code: "ID", name: "Indonesia" }`; `maskContact("whatsapp", "+61412345890") === "+61412 •• 890"`; `maskContact("telegram", "@sarah_bali") === "@sarah_bali"`; null → `""`.
- [ ] **Step 2: Run** `npm run test -w apps/web -- profile-view` → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(account): profile display helpers`

### Task 5: The member card on /account

**Files:**
- Create: `apps/web/src/components/account/ProfileCard.tsx` (card + three field rows)
- Create: `apps/web/src/components/account/autosave.ts` (framework-free scheduler + thin `useAutosave` hook)
- Test: `apps/web/src/components/account/autosave.test.ts`
- Modify: `apps/web/src/components/account/AccountView.tsx` (render `<ProfileCard>` above the balance card; pass `d.profile`, `d.email`, member-since date)
- Modify: `apps/web/src/app/[locale]/account/page.tsx` only if the card needs page-level props
- Modify: `apps/web/src/i18n/dictionaries/{en,ru,zh,ja}.ts` (`account.profile`: `title`, `placeholderName`, `invite`, `memberSince`, `name`, `contact`, `whatsapp`, `telegram`, `whatsappHint`, `telegramHint`, `country`, `searchCountry`, `saving`, `saved`, `errors.{fullName,contact,country,generic}`)

**Interfaces:**
- Consumes: `PATCH /api/account/profile` (Task 3), `flagOf`, `countryOptions`, `maskContact` (Task 4), `Profile`.
- Produces:
  - `createAutosaver<T>(save: (v: T) => Promise<void>, onStatus: (s: "idle" | "saving" | "saved" | "error") => void, delayMs = 800): { set(v: T): void; flush(): Promise<void>; dispose(): void }` — latest value wins; one request in flight.
  - `useAutosave<T>(save, delayMs?)` wraps it: returns `{ set, flush, status }`, flushes on blur (caller) and on `pagehide`.

- [ ] **Step 1: Failing tests** for `createAutosaver` with `vi.useFakeTimers()` (the web test env is `node`, no DOM): three `set` calls within 800 ms → one save with the last value; `flush()` before the delay saves immediately; a `set` during an in-flight save is sent after it resolves, not in parallel.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement `createAutosaver` + `useAutosave`, then `ProfileCard`** per spec "The card": name updates the card per keystroke; segmented WhatsApp/Telegram switch (radio group); country as a searchable listbox (combobox pattern, keyboard operable); per-row status in an `aria-live="polite"` region; inline error text from `errors.*`; tilt toward pointer only for `(pointer: fine)`; flag spring on change; glow warms with filled-field count; all motion off under reduced motion (use the existing `components/motion` helpers). Empty state: faded `placeholderName` and `invite`, no percentage.
- [ ] **Step 4: Run** `npm run test -w apps/web && npm run typecheck` → PASS.
- [ ] **Step 5: Check in the browser** (dev server, signed in on the Clerk dev instance): typing updates the card, reload keeps values, invalid WhatsApp shows the error, keyboard-only works, 375 px width looks right.
- [ ] **Step 6: Commit** `feat(account): living member card with autosave`

### Task 6: Hide/show balance

**Files:**
- Create: `apps/web/src/components/account/useHiddenBalance.ts`
- Modify: `apps/web/src/components/account/AccountView.tsx` (eye button next to the balance; `data-testid="account-balance"` keeps the visible text)
- Modify: dictionaries (`account.hideBalance`, `account.showBalance`)

**Interfaces:**
- Produces: `useHiddenBalance(): [hidden: boolean, toggle: () => void]` — reads/writes `localStorage["locax.hideBalance"] === "1"`, default `false`, SSR-safe (start shown, sync after mount).

- [ ] **Step 1: Implement** the hook and the button (`aria-pressed={hidden}`, `aria-label` from the dictionary, `Eye`/`EyeOff` from lucide-react, 44 px target). Hidden text `Rp ••••••`. The order form's balance switch is untouched.
- [ ] **Step 2: Check in the browser**: toggle hides/shows, survives reload, screen reader name flips.
- [ ] **Step 3: Commit** `feat(account): hide or show the balance`

### Task 7: Order form prefill

**Files:**
- Modify: `apps/web/src/components/order/account-choice.ts` (add `prefillFrom`)
- Modify: `apps/web/src/components/order/account-choice.test.ts`
- Modify: `apps/web/src/components/order/OrderAccount.tsx` (new prop `onPrefill`, called once when the account is ready)
- Modify: `apps/web/src/components/order/OrderForm.tsx` (pass `onPrefill` that merges into `v` without overwriting)

**Interfaces:**
- Produces: `prefillFrom(current: Record<string, string>, account: { email: string; profile: Profile }): Record<string, string>` — sets `name` from `profile.fullName` and `contact` from `profile.contact ?? email`, **only where `current[k]` is empty**.

- [ ] **Step 1: Failing tests**: empty form → name and contact filled; profile without contact → contact = email; `current.name = "Typed"` stays `"Typed"`.
- [ ] **Step 2: Run** `npm run test -w apps/web -- account-choice` → FAIL.
- [ ] **Step 3: Implement** and wire it (`OrderAccount` already loads the account; call `onPrefill` once per mount when `state.status === "ready"`).
- [ ] **Step 4: Run** tests + `npm run e2e` (site e2e must stay green; accounts are off there).
- [ ] **Step 5: Commit** `feat(order): prefill name and contact from the profile`

### Task 8: Admin

**Files:**
- Modify: `apps/web/src/app/admin/customers/page.tsx` (name above email; search label/placeholder "Find a customer by name or email")
- Modify: `apps/web/src/app/admin/customers/[id]/page.tsx` ("Profile" panel: name, channel + contact, country with flag and English name, updated time via `ago`/`when`; "Not filled in yet" when empty)

- [ ] **Step 1: Implement** using `_ui` components the pages already use; reuse `flagOf` from Task 4.
- [ ] **Step 2: Run** `npm run typecheck && npm run test -w apps/web`; check both pages in the browser.
- [ ] **Step 3: Commit** `feat(admin): customer profile in the customer list and detail`

### Task 9: Privacy Policy

**Files:**
- Modify: `apps/web/src/i18n/dictionaries/{en,ru,zh,ja}.ts` (`legal.privacy` intro, sections 1 and 2; `updated` date stays "6 December 2026" in each language's format)

- [ ] **Step 1: Edit en** exactly per spec "Privacy Policy": intro without "who we share it with"; section 1 adds "- Profile details, if you add them: your full name, your WhatsApp or Telegram contact and your country."; section 2 adds "- To fill in your orders for you and contact you about them." and "- To show you, in your account, LocaX partner merchants in Kuta and Denpasar where you can use a remaining balance, and loyalty rewards."; replaces the advertising line with "We never sell your data or share it with merchants or anyone else for their marketing."
- [ ] **Step 2: Translate the same changes** into ru, zh, ja, matching each file's existing tone.
- [ ] **Step 3: Run** `npm run typecheck && npm run e2e` (legal pages render).
- [ ] **Step 4: Commit** `content(privacy): profile details and partner merchants, in all four languages`

### Task 10: Ship

- [ ] **Step 1:** `npm run typecheck && npm test && npm run e2e && npm run e2e:live` → all green.
- [ ] **Step 2:** Restore `apps/market-worker/dist/main.mjs` and `apps/web/tsconfig.json` if a build changed them; `bash deploy/server/deploy.sh` (it runs `db:migrate` on the server, so migration 0009 applies), then `git push origin master:main`.
- [ ] **Step 3:** On loca.exchange signed in: card saves and survives reload, balance hide works, order form prefilled; on control.loca.exchange the customer shows the profile.
