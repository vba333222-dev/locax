# Admin Finance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An owner-only `/admin/finance` page that keeps the books for the whole business, across all payout methods:
- automatic deposit and completion rate snapshots;
- per-order profit, its breakdown, and rate risk;
- an append-only cash book;
- per-method rows;
- CSV export.

**Architecture:**
- **Snapshots:** the web admin actions fetch the live worker rate and pass it into `recordDeposit` and `transitionOrder` (the db package stays I/O-free).
- **Calculations:** a new `packages/db/src/finance.ts` holds the aggregates and the cash book.
- **Page:** a server-rendered page reads the period from query params.

**Tech Stack:** drizzle/Postgres (PGlite in tests), decimal.js, Next 16 server actions, vitest, Playwright live e2e.

**Spec:** `docs/superpowers/specs/2026-12-05-admin-finance-design.md`

## Global Constraints

- Global bookkeeping across cash, bank, ewallet and atm. Nothing depends on ATM being on (it is currently off).
- Profit counts **COMPLETED** orders only. The period is `completed_at` in **WITA (Asia/Makassar, UTC+8)**, `[from 00:00, to+1 00:00)`.
- Formulas:
  - `usdt = coalesce(deposit_received_usdt, usdt_to_send)`
  - `cost = payout_idr − balance_used_idr`
  - `dep = coalesce(deposit_rate_idr, rate_idr)`
  - `margin = usdt×rate_idr − cost`
  - `rate_diff = usdt×(dep − rate_idr)`
  - `profit = usdt×dep − cost`
  - `rate_risk = usdt×(complete_rate_idr − dep)`, null when `complete_rate_idr` is null; never added to profit.
  - `estimate = deposit_rate_idr is null`
- Rounding: each order's IDR figure is rounded half-up to a whole rupiah, then summed. Never use JS floats.
- Courier fee is excluded from profit.
- Net profit = order profit + cash in (excluding category `capital`) − cash out − sum of balance `adjustment` entries in the period.
  - A positive adjustment is a cost, a negative one is income.
- Cash book:
  - Append-only: no update or delete.
  - Void = reversing entry (opposite direction, same amount, `reverses_id`, note `Koreksi: <original note>`).
  - At most one reversal per entry, and a reversal cannot be reversed.
  - Every create and void is written to `audit_log`.
- Categories:
  - out: `operational, courier, bank_atm_fees, salary, marketing, other`
  - in: `capital, other_income`
- Note: required, at most 200 characters. Amount: whole rupiah > 0.
- Permissions: `finance.read` and `finance.write`, owner only.
- A failing rate feed never blocks recording a deposit or completing an order.

## Review Focus

- **A late deposit (REQUOTE_REQUIRED → requote):** `rate_idr` changes after `deposit_rate_idr` is captured. Profit must still be `usdt×dep − cost`, so only the split between margin and rate_diff moves. Tested in Task 3.
- **An order using balance:** cost excludes `balance_used_idr`. Tested in Task 3.
- **Period boundary at 23:59 WITA vs 00:00 WITA** (UTC 15:59 / 16:00). Tested in Task 4 (`witaRange`) and Task 3.
- **A double void or voiding a reversal:** rejected with a code, nothing written. Tested in Task 3.
- **A rate feed that returns degraded, stale or null:** the snapshot stays null and the action succeeds. Tested in Task 2 (`snapshotRate`).

---

### Task 1: Schema, migration, permissions

**Files:**
- Modify: `packages/db/src/schema.ts` (orders columns, `cashEntries` table, add to `schema`)
- Generate: `packages/db/drizzle/0007_*.sql` via `npm run generate -w @locax/db`
- Modify: `packages/db/src/admin.ts:30-35`

**Interfaces:**
- Produces:
  - orders columns `depositRateIdr`, `depositRateAt`, `completeRateIdr`, `completeRateAt` (numeric(20,4) / ts, nullable).
  - `cashEntries` with columns `id uuid pk`, `occurredOn date notNull`, `direction text`, `category text`, `amountIdr numeric(24,0)`, `note text`, `reversesId uuid unique null → cash_entries.id`, `createdBy text`, `createdAt ts default now`.
  - Checks: direction in (in, out); amount > 0; category in the list; `char_length(note) between 1 and 200`.
  - Index on `(occurred_on)`.
  - `CASH_CATEGORIES = { out: [...], in: [...] } as const`.
  - `Action` gains `"finance.read" | "finance.write"`, owner only.

- [ ] Step 1: Test in `admin.test.ts`: `can("owner","finance.write")` is true; `can("operator","finance.read")` and `can("viewer","finance.read")` are false. Run it and watch it FAIL.
- [ ] Step 2: Add the perms, schema and categories. Run `npm run generate -w @locax/db` and check that the SQL contains only the new columns and the new table.
- [ ] Step 3: Run `npm test -w @locax/db`: PASS (createTestDb applies migrations).
- [ ] Step 4: Commit `feat(db): finance schema (rate snapshots, cash book) and owner-only finance permissions`.

### Task 2: Automatic rate snapshots

**Files:**
- Modify: `packages/db/src/orders.ts` (`recordDeposit`, `transitionOrder`, new `snapshotRate`)
- Modify: `apps/web/src/app/admin/actions.ts` (`depositAction`, `transitionAction`)
- Modify: `apps/web/src/lib/server/app.ts` (export `liveRate()`)
- Test: `packages/db/src/orders.test.ts`

**Interfaces:**
- Produces:
  - `snapshotRate(r: RateInput | null): string | null`: the rate only when status is not `unavailable`, rate, source and ageMs are present, and `ageMs <= staleMs`. Otherwise null.
  - `recordDeposit(db, reference, p: { txHash; amountUsdt; actor; rateIdr?: string | null }, now)` sets `depositRateIdr` and `depositRateAt = now` when `rateIdr` is given.
  - `transitionOrder(db, reference, to, actor, note?, now?, opts?: { rateIdr?: string | null })`. When `to === "COMPLETED"` and `rateIdr` is given, it sets `completeRateIdr`/`completeRateAt` and also sets `depositRateIdr`/`At` if they are still null. Values that are already set are never overwritten.
  - web `liveRate(): Promise<string | null>` = `snapshotRate(await getRate().catch(() => null))`.

- [ ] Step 1: Tests:
  - `snapshotRate` returns `"16250.5"` for an ok fresh input, and null for `unavailable`, `rate:null`, and `ageMs > staleMs`.
  - recordDeposit with `rateIdr:"16300"` stores 16300.0000 and the timestamp; without it, null.
  - Complete with `rateIdr:"16400"` sets complete=16400 and keeps deposit=16300.
  - Complete with a null deposit rate fills both with 16400.
  - Complete without `rateIdr` leaves both null.
  - FAIL.
- [ ] Step 2: Implement. In actions:
  - `depositAction` passes `rateIdr: await liveRate()`.
  - `transitionAction` passes `{ rateIdr: to === "COMPLETED" ? await liveRate() : undefined }`.
- [ ] Step 3: `npm test -w @locax/db` PASS; `npx tsc --noEmit --incremental false` in apps/web clean.
- [ ] Step 4: Commit `feat: lock the market rate automatically at deposit and at completion`.

### Task 3: Finance queries and cash book (`packages/db/src/finance.ts`)

**Files:**
- Create: `packages/db/src/finance.ts`, `packages/db/src/finance.test.ts`
- Modify: `packages/db/src/index.ts` (`export * from "./finance"`)

**Interfaces:**
- Consumes: Task 1 columns, `audit` from admin.ts.
- Produces:
  - `type Range = { from: Date; to: Date }` (UTC instants, `to` exclusive).
  - `financeOrders(db, range, { limit, offset }): Promise<FinanceOrderRow[]>`. Row: `{ reference, payoutMethod, completedAt, usdt, rateIdr, depositRateIdr, completeRateIdr, payoutIdr, costIdr, profitIdr, rateRiskIdr: string|null, estimate: boolean }`, newest first.
  - `financeSummary(db, range): Promise<FinanceSummary>` with:
    - `orders` (count completed);
    - `closedOther` (count REFUNDED/REJECTED/CANCELLED/EXPIRED updated in range);
    - `usdt`, `payoutIdr`, `costIdr`;
    - `marginIdr`, `rateDiffIdr`, `profitIdr`;
    - `spreadIdr`, `serviceIdr`, `networkIdr`, `promoIdr`;
    - `rateRiskIdr`, `rateRiskOrders`;
    - `estimateOrders`;
    - `cashInIdr` (excluding capital), `capitalIdr`, `cashOutIdr`;
    - `adjustmentsIdr`;
    - `netProfitIdr`;
    - `liabilityIdr` (current sum of all balance entries);
    - `byMethod: Record<"cash"|"bank"|"ewallet"|"atm", { orders; usdt; payoutIdr; profitIdr }>` (all four keys, always present).
    - All money values are decimal strings.
  - `addCashEntry(db, { occurredOn: string /*YYYY-MM-DD*/, direction, category, amountIdr, note }, actor): Promise<{ id }>`
  - `voidCashEntry(db, id, actor): Promise<{ id }>`
  - `listCashEntries(db, { fromDay, toDay }): Promise<CashEntry[]>` (includes `reversed: boolean`)
  - `FinanceError` with codes `INVALID_INPUT | NOT_FOUND | ALREADY_VOIDED | IS_REVERSAL`.
- Approach: per-order SQL numeric expressions with `round(…)` per row; sums in an outer query; the cash book is inserted in one transaction together with `audit`. The cash-book date range is in WITA days (`occurred_on`).

- [ ] Step 1: Tests (seed orders by direct insert, as `balance-orders.test.ts` does):
  - **A.** bank order: usdt 100, rate 16000, deposit 16100, complete 16050, payout 1580000, balance_used 0. Expect:
    - profit `30000` (1610000 − 1580000);
    - margin `20000`, rateDiff `10000`;
    - rateRisk `-5000`;
    - estimate false.
  - **B.** cash order, no snapshots: rate 16000, usdt 50, payout 790000. Expect profit `10000`, estimate true, rateRisk null.
  - **C.** ewallet order with balance_used 20000, payout 820000, usdt 50, deposit 16400: cost `800000`, profit `20000`.
  - A completed order at 2026-12-04T16:00Z falls in WITA day 12-05; one at 15:59:59Z does not.
  - byMethod has all four keys, and atm is zeros.
  - Cash book: out 300000 operational, in 1000000 capital, in 50000 other_income, an adjustment +10000 in the period. Expect `netProfitIdr` = order profit + 50000 − 300000 − 10000.
  - Void creates a reversal and the original shows `reversed:true`; the net is back to without it. Voiding again → `ALREADY_VOIDED`; voiding the reversal → `IS_REVERSAL`. Both write audit rows.
  - Invalid inputs (amount 0, a decimal amount, an unknown category, a category in the wrong direction, an empty note, a note of 201 characters, a bad date) → `INVALID_INPUT`.
  - FAIL.
- [ ] Step 2: Implement.
- [ ] Step 3: `npm test -w @locax/db` PASS.
- [ ] Step 4: Commit `feat(db): finance summary, per-order profit, append-only cash book`.

### Task 4: Admin finance page, actions, CSV, nav

**Files:**
- Create:
  - `apps/web/src/app/admin/finance/page.tsx`
  - `apps/web/src/app/admin/finance/period.ts` + `period.test.ts`
  - `apps/web/src/app/admin/finance/export/route.ts`
- Modify:
  - `apps/web/src/app/admin/actions.ts` (`addCashEntryAction`, `voidCashEntryAction`)
  - `apps/web/src/app/admin/layout.tsx` (nav item "Finance", icon `finance` → lucide `Wallet`, only when `can(role,"finance.read")`)
  - `AdminNav.tsx` ICONS
- Test: `apps/web/e2e/live/admin.spec.ts`

**Interfaces:**
- Consumes: Task 3 functions; `requireAdmin("finance.read" | "finance.write")`; `parseIdrInput` for the amount; `_ui.tsx` table and panel helpers.
- Produces:
  - `witaRange(q: { p?: string; from?: string; to?: string }, now: Date): { range: Range; fromDay: string; toDay: string; label: string }`.
    - `p`: `today | 7d | month` (default `month`).
    - `from`/`to`: `YYYY-MM-DD`. Invalid or reversed values fall back to `month`. The range is capped at 366 days.
  - Export route `GET /admin/finance/export?…` returns `text/csv` with `Content-Disposition: attachment; filename="locax-finance-<from>-<to>.csv"`.
    - Two sections, orders then cash entries.
    - Cells beginning with `= + - @` are prefixed with `'`.
    - Owner only (otherwise 403).

- [ ] Step 1: `period.test.ts`:
  - `today` at 2026-12-04T16:30Z gives fromDay `2026-12-05` and range `2026-12-04T16:00Z`–`2026-12-05T16:00Z`.
  - `month` on 2026-12-05 gives `2026-12-01`..`2026-12-31`.
  - `7d` covers 7 days ending today.
  - `from=2026-12-10&to=2026-12-01` falls back to month.
  - FAIL, then implement, then PASS.
- [ ] Step 2: Page:
  - Period links plus a date range form (GET).
  - Tiles from `financeSummary`: net profit is first and largest; rate risk is labelled "Not counted in profit".
  - Estimate count note.
  - Breakdown, per-method table, orders table (50 per page, `?page=`).
  - Cash book list with a Void button (form with `confirm`-free two-step: a "Void" submit shows the reversal note in the flash).
  - Add-entry form (date default today WITA, direction select, category select grouped by direction, amount, note).
  - All numbers `tabular-nums`, formatted with the existing IDR formatter.
- [ ] Step 3: Live e2e `admin.spec.ts` "finance":
  - The owner opens Finance.
  - Adds an out entry Rp250.000 "Sewa kantor", sees it and the net profit change.
  - Voids it and sees "Koreksi: Sewa kantor".
  - The export link returns a CSV containing "Sewa kantor".
  - An operator does not see the nav item and is redirected from `/admin/finance`.
- [ ] Step 4: Run web unit tests, tsc, site e2e and live e2e: all PASS.
- [ ] Step 5: Commit `feat(admin): Finance page (period summary, profit, rate risk, per method, cash book, CSV)`.

### Task 5: Docs and deploy

- [ ] Update `PRODUCT.md` (admin finance line) and `deploy/server/README.md` (migration 0007 runs in deploy.sh).
- [ ] Restore `apps/market-worker/dist/main.mjs` and `apps/web/tsconfig.json`.
- [ ] Commit, `bash deploy/server/deploy.sh`, then `git push -q origin master:main`.
- [ ] Check `/admin/finance` responds on prod (through the allowlist) and `/api/health` is ok.
