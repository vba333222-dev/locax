# Customer accounts, balance and history: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Customers sign in with an email code (Clerk, emails through Resend). They see a balance ledger fed by ATM banknote remainders, use the balance in their next order or withdraw it, and admins manage customers and withdrawals.

**Architecture:**
- Money logic lives in `@locax/db`:
  - a new `balance.ts` (customers and ledger);
  - a new `withdrawals.ts`;
  - hooks inside `orders.ts` (create, transition, expire, requote).

  Each runs in a Postgres transaction with a row lock on the customer.
- The pure ATM split lives in `@locax/pricing`, so the calculator and the server compute the same numbers.
- The web app adds Clerk (provider, `clerkMiddleware` in `proxy.ts`, custom Dusk sign-in), account APIs and pages, a Clerk `email.created` webhook that sends through Resend, and Admin pages.
- Everything account-related is off when Clerk keys or the DB are missing (demo mode).

**Tech Stack:**
- Next.js 16 App Router, React 19, Tailwind v4 (Dusk tokens)
- drizzle + Postgres (PGlite in unit tests), decimal.js
- `@clerk/nextjs` (current major; use the API that Context7 `/clerk/clerk-docs` shows at build time), `resend`
- vitest, Playwright

**Spec:** `docs/superpowers/specs/2026-12-05-customer-accounts-balance-design.md`

## Global Constraints

- **Amounts:** all IDR amounts are whole rupiah, stored as `numeric(24,0)`, handled as strings and decimal.js. Never JS floats for money.
- **Ledger:**
  - `balance_entries` rows are never updated or deleted;
  - the balance = SUM(amount_idr) and never goes below 0;
  - at most one row per `(order_id, kind)` and per `(withdrawal_id, kind)`.
- **Release statuses** are `PROMO_RELEASED` = `["EXPIRED","CANCELLED","REJECTED","REFUNDED"]` (reuse the export from `packages/db/src/promos.ts`).
- **Settings defaults:** `atm_note_idr` = `"100000"`; `withdraw_min_idr` = `"10000"`.
- **Ledger kinds:** `atm_remainder`, `order_use`, `order_use_return`, `withdrawal`, `withdrawal_return`, `adjustment`.
- **Withdrawal statuses:** `REQUESTED`, `PAID`, `REJECTED`. One open (REQUESTED) per customer. No fee.
- **Copy:** use "IDR", never "Rupiah". Every customer-facing string goes into `src/i18n/dictionaries/{en,ru,zh,ja}.ts` with the same shape in all four. The OTP email is in English.
- **Admin:** keeps its own auth and never uses Clerk.
  - Adjustments need `settings.write`.
  - Withdrawal decisions need `orders.write`.
  - Revealing withdrawal details needs `payout.read`.
  - Every admin money action writes `audit_log`.
- **Config:** env vars `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SIGNING_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM` (default `LocaX <login@loca.exchange>`). Never commit them.
- **Accounts on/off:**
  - `accountsEnabled()` = DB configured AND `RATE_MODE=live` AND both Clerk keys present.
  - When it is false: no sign-in UI, the account routes 404, and ATM works as today (no split, no account needed).
- **CSP:** only add the Clerk FAPI origin (from the publishable key: `https://clerk.loca.exchange` in prod, `https://*.clerk.accounts.dev` in dev) to script-src, connect-src and img-src. Add `https://challenges.cloudflare.com` to script-src and frame-src, and `worker-src 'self' blob:`. Nothing else.
- **Workflow:** feature branch `feat/accounts`, commits per task with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Use `git push -q origin master:main` only after the final verification.

## Review Focus

1. **A double submit** (two tabs, double click) of "use balance" orders or withdrawals must spend the balance once. The second request sees balance 0 and gets order `balance_used 0`, or a withdrawal error `INSUFFICIENT_BALANCE`. Tested in Tasks 3, 4 and 5.
2. **`useBalance: true` with a zero balance** is not an error: the order is created with `balance_used_idr = 0`. Tested in Task 4.
3. **A signed-out client posting an ATM order straight to `/api/orders`** gets 401 `ACCOUNT_REQUIRED` while accounts are enabled. Tested in Task 8.
4. **An ATM payout below one banknote** is refused with `ATM_TOO_SMALL`, not created with `atm_idr = 0`. Tested in Task 4.
5. **A forged or unsigned webhook** gets 400 and sends no email. An ignored event type gets 200. Tested in Task 7.

---

### Task 1: ATM split in the pricing engine

**Files:**
- Modify: `packages/pricing/src/index.ts`
- Test: `packages/pricing/src/index.test.ts` (same file as the existing pricing tests)

**Interfaces:**
- Produces: `atmSplit(payoutIdr: string, noteIdr: string): { atmIdr: string; remainderIdr: string }`.
  - Integers as strings.
  - `atmIdr` = the largest multiple of `noteIdr` that is ≤ payout; `remainderIdr` = payout − atmIdr.
  - Throws on a note ≤ 0 or a non-integer input.

- [ ] **Step 1: Write the failing tests**

```ts
describe("atmSplit", () => {
  it("splits into whole notes and a remainder", () => {
    expect(atmSplit("18012050", "100000")).toEqual({ atmIdr: "18000000", remainderIdr: "12050" });
    expect(atmSplit("18050000", "50000")).toEqual({ atmIdr: "18050000", remainderIdr: "0" });
  });
  it("below one note the ATM part is 0", () => expect(atmSplit("99999", "100000")).toEqual({ atmIdr: "0", remainderIdr: "99999" }));
  it("rejects a bad note", () => expect(() => atmSplit("100", "0")).toThrow());
});
```

- [ ] **Step 2:** `npm test -w @locax/pricing`. Expected: FAIL, atmSplit is not exported.
- [ ] **Step 3:** Implement with decimal.js (`floor(p / n) * n`) and export it.
- [ ] **Step 4:** `npm test -w @locax/pricing`. Expected: PASS (38 + 3).
- [ ] **Step 5:** Commit `feat(pricing): atmSplit for whole-banknote ATM payouts`.

---

### Task 2: Schema, migration and settings

**Files:**
- Modify: `packages/db/src/schema.ts`, `packages/db/src/settings.ts`
- Create: `packages/db/drizzle/0006_*.sql` (via `npm run generate -w @locax/db`)
- Test: `packages/db/src/settings.test.ts` if it exists; otherwise add the assertions to `promos.test.ts`'s sibling `balance.test.ts` in Task 3.

**Interfaces:**
- Produces tables, exported and added to `schema`:
  - **`customers`:**
    - `id` uuid pk
    - `clerkUserId` text unique not null
    - `email` text not null
    - `createdAt`
  - **`balanceEntries`:**
    - `id` bigserial pk
    - `customerId` uuid fk not null
    - `amountIdr` numeric(24,0) not null, check ≠ 0
    - `kind` text, check in the six kinds
    - `orderId` uuid fk null
    - `withdrawalId` uuid fk null
    - `note` text null
    - `actor` text not null
    - `createdAt`
    - Indexes: `(customerId, createdAt)`; partial unique indexes `(orderId, kind) where orderId is not null` and `(withdrawalId, kind) where withdrawalId is not null`.
  - **`withdrawals`:**
    - `id` uuid pk
    - `customerId` fk
    - `amountIdr` numeric(24,0), check > 0
    - `method` text, check in (`bank`, `ewallet`)
    - `detailsEnc` text not null
    - `status` text default `REQUESTED`, check in the 3 statuses
    - `adminNote` text null
    - `paidRef` text null
    - `createdAt`, `decidedAt` null, `decidedBy` null
    - Partial unique index `(customerId) where status='REQUESTED'` (enforces one open request).
  - **`orders` gains:**
    - `customerId` uuid fk null + index
    - `atmIdr` numeric(24,0) null
    - `remainderIdr` numeric(24,0) null
    - `balanceUsedIdr` numeric(24,0) not null default 0
- Produces settings `atm_note_idr: string` and `withdraw_min_idr: string` (zod: integer string ≥ 1000, ≤ 10,000,000). Defaults per Global Constraints.

- [ ] **Step 1: Write the failing test**

```ts
it("money settings have safe defaults and refuse nonsense", async () => {
  expect(await getSetting(db, "atm_note_idr")).toBe("100000");
  expect(await getSetting(db, "withdraw_min_idr")).toBe("10000");
  await expect(setSetting(db, "atm_note_idr", "0", "t")).rejects.toThrow();
});
```

- [ ] **Step 2:** Run `npm test -w @locax/db`. Expected: FAIL.
- [ ] **Step 3:** Add the tables, columns and settings, then run `npm run generate -w @locax/db` and check the SQL: it adds only, with no drops or renames.
- [ ] **Step 4:** Run `npm test -w @locax/db && npm run typecheck -w @locax/db`. Expected: PASS (61 + 1).
- [ ] **Step 5:** Commit `feat(db): customers, balance ledger, withdrawals tables; ATM note and withdrawal minimum settings`.

---

### Task 3: Customers and the ledger (`balance.ts`)

**Files:**
- Create: `packages/db/src/balance.ts`, `packages/db/src/balance.test.ts`
- Modify: `packages/db/src/index.ts` (`export * from "./balance"`)

**Interfaces:**
- Consumes: Task 2 tables.
- Produces:
  - `type Tx` is already defined in `promos.ts`; export it from there and reuse it.
  - `ensureCustomer(db: Db, clerkUserId: string, email: string): Promise<{ id: string; email: string }>` upserts on `clerkUserId` and updates `email` when it changed.
  - `lockBalance(tx: Tx, customerId: string): Promise<string>` runs `SELECT … FOR UPDATE` on the customer row, then returns SUM as an integer string ("0" when empty).
  - `getBalance(db: Db | Tx, customerId: string): Promise<string>`.
  - `addEntry(tx: Tx, e: { customerId: string; amountIdr: string; kind: LedgerKind; orderId?: string; withdrawalId?: string; note?: string; actor: string }): Promise<boolean>` inserts with `onConflictDoNothing` and returns false when the unique index swallowed it. Debits must be preceded by `lockBalance` in the same tx.
  - `listEntries(db: Db, customerId: string, limit = 100)`: newest first, joined with the order reference.
  - `adjustBalance(db: Db, customerId: string, amountIdr: string, reason: string, actor: string): Promise<void>`:
    - reason 3–200 characters, amount a non-zero signed integer;
    - takes the lock;
    - refuses with `BalanceError("INSUFFICIENT_BALANCE")` if the result would be < 0;
    - writes an `adjustment` row and an `audit_log` row `balance.adjust`.
  - `class BalanceError extends Error { code: "INSUFFICIENT_BALANCE" | "INVALID_INPUT" | "NOT_FOUND" | "OPEN_WITHDRAWAL" | "BELOW_MINIMUM" }`.
  - `type LedgerKind`.

- [ ] **Step 1: Write the failing tests** (PGlite, same setup style as `promos.test.ts`)

```ts
it("ensureCustomer is idempotent and follows an email change", async () => {
  const a = await ensureCustomer(db, "user_1", "a@x.com");
  const b = await ensureCustomer(db, "user_1", "new@x.com");
  expect(b.id).toBe(a.id); expect(b.email).toBe("new@x.com");
});
it("balance is the sum of entries; an adjustment cannot take it below zero", async () => {
  const c = await ensureCustomer(db, "user_1", "a@x.com");
  await adjustBalance(db, c.id, "5000", "goodwill", "owner@x");
  await expect(adjustBalance(db, c.id, "-6000", "fix", "owner@x")).rejects.toMatchObject({ code: "INSUFFICIENT_BALANCE" });
  expect(await getBalance(db, c.id)).toBe("5000");
  expect((await db.select().from(auditLog)).map((r) => r.action)).toContain("balance.adjust");
});
it("two concurrent debits of the whole balance: exactly one succeeds", async () => {
  const c = await ensureCustomer(db, "user_1", "a@x.com");
  await adjustBalance(db, c.id, "5000", "seed", "owner@x");
  const r = await Promise.allSettled([adjustBalance(db, c.id, "-5000", "a", "o"), adjustBalance(db, c.id, "-5000", "b", "o")]);
  expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
  expect(await getBalance(db, c.id)).toBe("0");
});
```

PGlite serialises connections, so the concurrency test passes there trivially. Also add the same test to `pg.integration.test.ts` so it runs on real Postgres in the live e2e DB.

- [ ] **Step 2:** `npm test -w @locax/db`. Expected: FAIL (module missing).
- [ ] **Step 3:** Implement `balance.ts`.
- [ ] **Step 4:** `npm test -w @locax/db`. Expected: PASS.
- [ ] **Step 5:** Commit `feat(db): customer ledger with locked debits and audited adjustments`.

---

### Task 4: Orders use the ledger

**Files:**
- Modify: `packages/db/src/orders.ts`
- Test: `packages/db/src/balance-orders.test.ts` (new)

**Interfaces:**
- Consumes: `atmSplit` (Task 1); `lockBalance`, `addEntry` (Task 3); `getSetting(db,"atm_note_idr")`.
- Produces:
  - **`CreateOrderInput`** gains `customerId?: string | null` and `useBalance?: boolean`.
  - **New `OrderErrorCode`s:** `"ACCOUNT_REQUIRED" | "ATM_TOO_SMALL"`.
    - `createOrder` throws `ACCOUNT_REQUIRED` when `payoutMethod === "atm"` and `deps.accountsEnabled && !customerId`.
    - `OrderDeps` gains `accountsEnabled?: boolean` (default false, so the existing tests are untouched).
  - **`PublicOrder`** gains `balanceUsedIdr: string`, `totalPayoutIdr: string` (= quote payout + balance used) and `atm: { atmIdr: string; remainderIdr: string; credited: boolean } | null`.
  - **`orders.payoutIdr`** is the **total** to pay (quote payout + balance used); `quoteSnapshot.payoutIdr` stays the pricing result. Admin and the operator read `payoutIdr`.
  - **`listCustomerOrders(db: Db, customerId: string, limit = 50)`:** reference, status, totalPayoutIdr, payoutMethod, createdAt; newest first.

**Behaviour (each line is a test in Step 1):**
- **Inside the create transaction,** when `useBalance && customerId`:
  - `lockBalance`, then `balanceUsed` = the whole balance;
  - when > 0, an `order_use` row with `−balanceUsed` and `actor: "customer"`.
- **ATM split:** `atmSplit(quotePayout + balanceUsed, atm_note_idr)`, stored in `atmIdr`/`remainderIdr`. An `atmIdr` of `"0"` throws `ATM_TOO_SMALL` before anything is written.
- **`transitionOrder`:**
  - `to === "COMPLETED"` with `customerId` and `remainderIdr > 0` → `atm_remainder` (+remainder, `actor: "system"`).
  - `to ∈ PROMO_RELEASED` with `balanceUsedIdr > 0` → `order_use_return` (+balanceUsed).
- **`expireDueOrders`** writes `order_use_return` for each expired order with `balanceUsedIdr > 0`, in the same transaction.
- **`requoteOrder`:**
  - if an `order_use_return` exists for the order, set `balanceUsedIdr = 0`;
  - then `payoutIdr = q.payoutIdr + balanceUsedIdr`;
  - for ATM, recompute the split with the current `atm_note_idr`, and `ATM_TOO_SMALL` refuses the requote.

- [ ] **Step 1: Write the failing tests** (reuse `deps()`/`input` from `promos.test.ts`, with `accountsEnabled: true`)

```ts
it("ATM order needs an account and splits whole notes from the remainder", async () => {
  expect(await code(createOrder(db, deps(), { ...atm }))).toBe("ACCOUNT_REQUIRED:");
  const o = await createOrder(db, deps(), { ...atm, customerId: c.id });
  expect(Number(o.atm!.atmIdr) % 100000).toBe(0);
  expect(Number(o.atm!.atmIdr) + Number(o.atm!.remainderIdr)).toBe(Number(o.totalPayoutIdr));
});
it("remainder is credited once on COMPLETED", async () => { /* walk DEPOSIT_RECEIVED→APPROVED→PAYING_OUT→COMPLETED; balance == remainder; a second credit attempt via addEntry returns false */ });
it("useBalance takes the whole balance, adds it to the payout and returns it on cancel", async () => {
  await adjustBalance(db, c.id, "12050", "seed", "o");
  const o = await createOrder(db, deps(), { ...input, customerId: c.id, useBalance: true });
  expect(o.balanceUsedIdr).toBe("12050");
  expect(Number(o.totalPayoutIdr) - Number(o.quote.payoutIdr)).toBe(12050);
  expect(await getBalance(db, c.id)).toBe("0");
  await transitionOrder(db, o.reference, "CANCELLED", "customer");
  expect(await getBalance(db, c.id)).toBe("12050");
});
it("useBalance with a zero balance is fine", async () => { /* balanceUsedIdr "0", no ledger row */ });
it("two concurrent orders using the balance: only one gets it", async () => { /* Promise.all of two creates; sum of balanceUsedIdr == 12050 */ });
it("expiry returns the balance; a revived order does not spend it again", async () => { /* expireDueOrders → balance back; recordDeposit late → requoteOrder → balanceUsedIdr "0", payoutIdr == quote payout */ });
it("payout below one banknote refuses ATM", async () => { /* atm_note_idr "10000000" → ATM_TOO_SMALL, no order row */ });
```

- [ ] **Step 2:** `npm test -w @locax/db`. Expected: the new tests FAIL; the existing ones pass.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm test -w @locax/db`. Expected: all PASS, including the old orders and promos tests.
- [ ] **Step 5:** Commit `feat(db): orders credit ATM remainders, spend and return balance`.

---

### Task 5: Withdrawals (`withdrawals.ts`)

**Files:**
- Create: `packages/db/src/withdrawals.ts`, `packages/db/src/withdrawals.test.ts`
- Modify: `packages/db/src/index.ts`

**Interfaces:**
- Consumes: Task 3.
- Produces:
  - `requestWithdrawal(db: Db, customerId: string, input: { amountIdr: string; method: "bank"|"ewallet"; details: Record<string, string> }, key: Buffer): Promise<{ id: string }>`:
    - `lockBalance` first;
    - refuses with `BELOW_MINIMUM` (< `withdraw_min_idr`), `INSUFFICIENT_BALANCE` (> balance) or `OPEN_WITHDRAWAL` (one is already REQUESTED; also catch the unique-index violation);
    - inserts the row with `detailsEnc = encryptJson(details, key)` and writes a `withdrawal` (−amount) row with `actor: "customer"`.
  - `markWithdrawalPaid(db, id, { paidRef: string (1–100); note?: string }, actor)` and `rejectWithdrawal(db, id, { reason: string (3–200) }, actor)`:
    - lock the withdrawal row; only from REQUESTED, otherwise `BalanceError("INVALID_INPUT")`;
    - set `status`, `decidedAt` and `decidedBy`;
    - reject writes `withdrawal_return` (+amount);
    - both write audit `withdrawal.paid` / `withdrawal.rejected`.
  - `listWithdrawals(db, { status?: string; customerId?: string })` joined with the customer email, and `readWithdrawalDetails(db, id, key)`.

- [ ] **Step 1: Write the failing tests:**
  - request → balance drops;
  - a second request → `OPEN_WITHDRAWAL`;
  - below the minimum → `BELOW_MINIMUM`;
  - above the balance → `INSUFFICIENT_BALANCE`;
  - reject → balance back, and rejecting again → `INVALID_INPUT`;
  - paid → balance stays down;
  - details round-trip through `readWithdrawalDetails`;
  - the audit actions are present.
- [ ] **Step 2:** Run the tests; they FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm test -w @locax/db && npm run typecheck`. Expected: PASS.
- [ ] **Step 5:** Commit `feat(db): customer withdrawals held on request, returned on reject`.

---

### Task 6: Clerk in the web app

**Files:**
- Modify: `apps/web/package.json` (`@clerk/nextjs`, `resend`, plus `@clerk/testing` as a dev dependency)
- Modify: `apps/web/src/proxy.ts`, `apps/web/next.config.ts` (CSP), `apps/web/src/app/[locale]/layout.tsx` (`ClerkProvider` only when enabled)
- Create: `apps/web/src/lib/server/customer.ts`
- Modify: `deploy/server/README.md` and the `.env.example` used by `deploy/server` (the new vars, the Clerk dashboard steps, DNS)

**Interfaces:**
- Produces:
  - `accountsEnabled(): boolean` (definition in Global Constraints).
  - `currentCustomer(): Promise<{ id: string; email: string; clerkUserId: string } | null>` is wrapped in `React.cache`. It reads Clerk `auth()` and `currentUser()` (primary email), then calls `ensureCustomer`.
  - The client-safe flag `NEXT_PUBLIC_ACCOUNTS=1`, set at build time by the deploy env when the keys are present, for client components.
- **`proxy.ts`:**
  - `export default clerkMiddleware(async (auth, req) => { …existing admin logic for /admin paths… })` when accounts are enabled; otherwise the existing function.
  - The matcher becomes Clerk's recommended matcher. The admin branch must behave byte-for-byte as now (cookie redirect + the three headers).
  - Keep the named `proxy` behaviour testable: export `adminGate(req)` and call it from both paths.
- **CSP:** derive the FAPI origin from the publishable key (base64 after `pk_live_`/`pk_test_`, without the trailing `$`). Use the CSP additions from Global Constraints.

- [ ] **Step 1: Write the failing tests**
  - A unit test in `apps/web/src/lib/server/customer.test.ts`: `accountsEnabled()` is false without keys, and true with DB + `RATE_MODE=live` + both keys (stub `process.env`).
  - A unit test for `clerkOrigin("pk_test_Zm9vLmNsZXJrLmFjY291bnRzLmRldiQ")` returning `"https://foo.clerk.accounts.dev"`.
- [ ] **Step 2:** `npm test -w @locax/web`. Expected: FAIL.
- [ ] **Step 3:** Implement. Check the current Clerk API in Context7 first (`ClerkProvider` props, `clerkMiddleware`, `auth()`).
- [ ] **Step 4:** Run `npm test -w @locax/web && npm run typecheck -w @locax/web && npm run e2e -w @locax/web`. Expected: PASS, 137 site tests unchanged, because accounts are off without keys.
- [ ] **Step 5:** Commit `feat(web): Clerk wiring behind accountsEnabled, CSP for Clerk only`.

---

### Task 7: OTP email through Resend

**Files:**
- Create: `apps/web/src/app/api/webhooks/clerk/route.ts`, `apps/web/src/lib/server/otp-email.ts`, `apps/web/src/lib/server/otp-email.test.ts`

**Interfaces:**
- Produces:
  - `renderOtpEmail(code: string): { subject: string; html: string; text: string }`:
    - subject `"Your LocaX code: 123456"`;
    - the code in large digits;
    - "valid for 10 minutes";
    - "If you didn't ask for this, ignore this email.";
    - inline styles only, Dusk colours.
  - **`POST /api/webhooks/clerk`:**
    - `verifyWebhook(req)` from `@clerk/nextjs/webhooks`; on failure 400;
    - for `email.created` with `data.data?.otp_code`, `resend.emails.send({ from: EMAIL_FROM, to: data.to_email_address, ... })`;
    - a send error returns 500 (Clerk retries); other events return 200;
    - rate limit 60/min per IP with the existing `allow()`;
    - the endpoint is excluded from the `sameOrigin` checks.
  - Inject the sender for tests: `export async function handleClerkEvent(evt, send: (m) => Promise<void>)`.

- [ ] **Step 1: Write the failing tests:**
  - `renderOtpEmail("482913")` contains `482913` in the html and the text, and the subject matches;
  - `handleClerkEvent` with `{type:"email.created", data:{to_email_address:"a@x.com", data:{otp_code:"482913"}}}` calls `send` once with `to: "a@x.com"`;
  - `{type:"user.created"}` → no send;
  - a `send` that throws → the function rethrows.
- [ ] **Step 2:** The tests FAIL.
- [ ] **Step 3:** Implement. Check the `email.created` payload field names in Context7 before finalising.
- [ ] **Step 4:** Run the tests; they PASS.
- [ ] **Step 5:** Commit `feat(web): send Clerk verification codes through Resend`.

---

### Task 8: Account APIs and order API changes

**Files:**
- Create: `apps/web/src/app/api/account/route.ts` (GET), `apps/web/src/app/api/account/withdrawals/route.ts` (POST)
- Modify: `apps/web/src/app/api/orders/route.ts`, `apps/web/src/app/api/config/route.ts`, `apps/web/src/lib/server/http.ts` (map `ACCOUNT_REQUIRED`→401, `ATM_TOO_SMALL`→400, `BalanceError` codes→400, `INSUFFICIENT_BALANCE`/`OPEN_WITHDRAWAL`→409), `apps/web/src/lib/server/app.ts` (`orderDeps().accountsEnabled = accountsEnabled()`)
- Test: `apps/web/e2e/live/accounts.spec.ts` (API part)

**Interfaces:**
- Produces:
  - **`GET /api/account`** → 404 when accounts are off; 401 when signed out; otherwise `{ email, balanceIdr, entries: [{ id, kind, amountIdr, reference|null, note|null, createdAt }], orders: listCustomerOrders, withdrawal: { id, amountIdr, method, status, adminNote, createdAt } | null (latest), withdrawMinIdr }`.
  - **`POST /api/account/withdrawals`** (same origin, 5/min per customer): zod `{ amountIdr: /^\d+$/, method, details }`. Details reuse the bank/e-wallet shapes from `orders/route.ts`, so extract them to a shared `payoutSchemas` in that file's module scope and import them.
  - **`POST /api/orders`** accepts `useBalance: z.boolean().optional()` and sets `customerId` from `currentCustomer()`.
  - **`/api/config`** adds `atmNoteIdr` and `accounts: accountsEnabled()`.
- **Live e2e auth:** use `@clerk/testing` (`clerkSetup`, `setupClerkTestingToken`) with dev keys from `E2E_CLERK_*` env. When they are absent, `test.skip` the signed-in cases with a clear message. The signed-out cases run whenever accounts are enabled.

- [ ] **Step 1: Write the failing live e2e tests:**
  - signed out: `GET /api/account` → 401, and an ATM `POST /api/orders` → 401 `ACCOUNT_REQUIRED`;
  - signed in (test user `+clerk_test` with code 424242): `GET` → balance `"0"`, then a withdrawal with no balance → 409.
- [ ] **Step 2:** Run them with `E2E_DATABASE_URL=… npm run e2e:live`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run them again. Expected: PASS (or the signed-in cases skipped with the message, when no dev keys are set); the 29 existing tests still pass.
- [ ] **Step 5:** Commit `feat(web): account and withdrawal APIs; orders attach the customer and can use the balance`.

---

### Task 9: Sign-in and account pages

**Files:**
- Create: `apps/web/src/app/[locale]/sign-in/page.tsx`, `apps/web/src/components/account/SignInForm.tsx`, `apps/web/src/app/[locale]/account/page.tsx`, `apps/web/src/components/account/{BalanceCard,LedgerList,WithdrawForm,AccountOrders}.tsx`, `apps/web/src/components/account/AccountChip.tsx`
- Modify: `apps/web/src/components/layout/Navbar.tsx`, `apps/web/src/components/track/DeviceOrders.tsx` (merge in the account orders when signed in), the dictionaries (`account.*`, `signIn.*`, `nav.signIn`, `nav.account`)

**Interfaces:**
- Consumes: Task 8 APIs; the Clerk hooks (`useSignIn`/`useSignUp` sign-in-or-up with email code; use the enumeration-safe variant that Context7 shows).
- **SignInForm:**
  - step 1: email (`type=email`, `autoComplete=email`, `name=email`);
  - step 2: code (`inputMode=numeric`, `autoComplete=one-time-code`, `maxLength=6`, paste-friendly);
  - resend is enabled after 30 s;
  - errors go inline in `aria-live`;
  - `redirect` search param: only a same-site path starting with `/` and not `//`, else `/{locale}/account`.
- **Account page** (a server component that redirects to sign-in when signed out; 404 when accounts are off):
  - the BalanceCard: big IDR balance, "Withdraw" (opens WithdrawForm inline) and "Use in my next exchange" (link to `/{locale}#calculator`);
  - the LedgerList: one sentence per kind, ±amount (credits ember, debits mist), the order link;
  - AccountOrders;
  - sign out.
- **WithdrawForm:**
  - amount (prefilled with the balance), method chips with `BANKS`/`EWALLETS` logos from `lib/payout.ts`, and the same fields as the order form;
  - shows the open request's status instead of the form while one is REQUESTED, and the reject reason when the latest was REJECTED.
- **Navbar:** "Sign in" or the AccountChip (initial + balance), only when `NEXT_PUBLIC_ACCOUNTS=1`.

- [ ] **Step 1: Write the failing site e2e tests:**
  - with accounts off (the default site e2e): no "Sign in" link, and `/en/account` and `/en/sign-in` → 404;
  - the existing assertions still pass.
- [ ] **Step 2: Write the failing live e2e tests** (signed in via `@clerk/testing`):
  - the account page shows "IDR 0" and an empty history;
  - after an admin adjustment of 12050 (seeded through `adjustBalance` in the test DB), it shows "IDR 12,050" and the adjustment row;
  - a withdrawal request shows "Requested".
- [ ] **Step 3:** Implement, in the Dusk style (reuse `ui/Input`, `ui/Button`, `Card`), with all four dictionaries.
- [ ] **Step 4:** Run `npm run e2e -w @locax/web` and `npm run e2e:live`. Expected: PASS.
- [ ] **Step 5:** Commit `feat(web): Dusk sign-in with email code, account page with balance, history and withdrawals`.

---

### Task 10: ATM split and balance in the calculator, order form and status page

**Files:**
- Modify: `apps/web/src/components/calculator/{QuoteProvider,Calculator,FeeBoard}.tsx`, `apps/web/src/components/order/{OrderForm,OrderStatus}.tsx`, `apps/web/src/hooks/useConfig.ts`, the dictionaries
- Test: `apps/web/e2e/live/accounts.spec.ts`, `apps/web/e2e/site.spec.ts`

**Interfaces:**
- Consumes: `atmSplit` (Task 1), `/api/config.atmNoteIdr`, `GET /api/account.balanceIdr`, `PublicOrder.atm/balanceUsedIdr/totalPayoutIdr`.
- **Calculator, with ATM selected and accounts on:** the line `"ATM IDR 18,000,000 · IDR 12,050 to your LocaX balance"` (`data-testid="atm-split"`). With accounts off: no line.
- **OrderForm:**
  - **ATM, signed out:** a card "Sign in to use cardless ATM" with a button to `/{locale}/sign-in?redirect=<current path+query>`; submit is blocked.
  - **Signed in with a balance above 0:** a switch "Use my balance (IDR 12,050)" (`name=useBalance`). When on, the ticket shows "From your LocaX balance +IDR 12,050" and the total.
- **OrderStatus and FeeBoard:** the balance line and the ATM split when present. The ATM line says "credited" after COMPLETED.

- [ ] **Step 1: Write the failing tests:**
  - site e2e (accounts off): ATM chosen → no `atm-split`, and the order form ATM fields are as today;
  - live e2e (signed in, seeded balance 12050): the switch is on → order created → the status page shows "+IDR 12,050" and the account balance shows 0; cancel → back to 12,050;
  - live e2e: ATM signed out → the sign-in card, with a redirect param containing `exchange/order`.
- [ ] **Step 2:** The tests FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run all e2e (site + live). Expected: PASS.
- [ ] **Step 5:** Commit `feat(web): ATM banknote split and use-my-balance in calculator, order form and status`.

---

### Task 11: Admin, customers and withdrawals

**Files:**
- Create: `apps/web/src/app/admin/customers/page.tsx`, `apps/web/src/app/admin/customers/[id]/page.tsx`, `apps/web/src/app/admin/withdrawals/page.tsx`, `apps/web/src/app/admin/withdrawals/RevealWithdrawal.tsx`
- Modify: `apps/web/src/app/admin/actions.ts` (`adjustBalanceAction`, `markWithdrawalPaidAction`, `rejectWithdrawalAction`), `apps/web/src/app/admin/AdminNav.tsx` (Customers, and Withdrawals with a REQUESTED count badge), `apps/web/src/app/admin/layout.tsx` (badge count), `apps/web/src/app/admin/orders/[reference]/page.tsx` (customer email link, ATM split row with credited/pending, "Balance used" row in the locked quote), `apps/web/src/app/admin/settings/page.tsx` (`atm_note_idr`, `withdraw_min_idr`)
- Test: `apps/web/e2e/live/admin.spec.ts`

**Interfaces:**
- Consumes: Tasks 3 and 5 functions, `_ui.tsx` primitives (`Panel`, `Field`, `btnCls`, `ConfirmSubmit`, `money`, `when`, `ago`, `Flash`).
- **Customers list:** search `?q=` by email (ilike), with the balance per row (SUM grouped).
- **Customer detail:** balance, ledger, orders, withdrawals, and the adjustment form (owner only: signed amount + reason).
- **Withdrawals:**
  - tabs Requested / Paid / Rejected;
  - each row has the customer, amount, method, age and "Reveal details" (`payout.read`, audited `withdrawal.reveal`);
  - "Mark paid" needs the transfer reference; "Reject" needs a reason, behind `ConfirmSubmit`.

- [ ] **Step 1: Write the failing live admin tests:**
  - adjust +12050 with a reason → the customer page shows IDR 12,050 and the audit has `balance.adjust`;
  - a viewer sees no adjustment form;
  - a REQUESTED withdrawal (seeded through `requestWithdrawal`) shows in the queue with badge "1" → reject with a reason → the balance is back;
  - another one → mark paid with a reference → status Paid.
- [ ] **Step 2:** The tests FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npm run e2e:live`. Expected: PASS.
- [ ] **Step 5:** Commit `feat(admin): customers with balances and adjustments, withdrawals queue, ATM split on orders`.

---

### Task 12: Verify, document, deploy

**Files:**
- Modify: `apps/web/PRODUCT.md` (accounts and balance section), `deploy/server/README.md` (from Task 6, checked)

- [ ] **Step 1:** Run every suite:
  - `npm test` in all workspaces;
  - `npm run typecheck`;
  - `npm run e2e -w @locax/web`;
  - the live e2e against embedded Postgres.

  Expected: all pass; the signed-in cases skipped only if no Clerk dev keys were given.
- [ ] **Step 2:** `npm run build -w @locax/web` without Clerk keys. Expected: it builds, and the site behaves as today.
- [ ] **Step 3:** Merge `feat/accounts` → master (ff), run `bash deploy/server/deploy.sh`, then `git push -q origin master:main`.
  - Expected: "migrations applied", health 200.
  - Production keeps accounts off until the client's keys are in `/etc/locax/web.env`.
- [ ] **Step 4:** On prod, `curl -s https://loca.exchange/api/config | grep -o '"accounts":[a-z]*'`. Expected: `"accounts":false`.
- [ ] **Step 5:** Commit any doc touch-ups as `docs: accounts and balance`.
