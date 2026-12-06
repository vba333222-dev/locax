# Balance Adjustment Types Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every manual balance adjustment carries a type (order correction, compensation, cash payout, other) that sets its sign rule, what the customer reads, and how finance counts it.

**Architecture:** One nullable column `balance_entries.adjustment_type` (check-constrained) and a narrowed unique index; `adjustBalance` gains an optional last argument so existing callers keep working as `other`. Finance splits the old `adjustmentsIdr`; report rows are chosen per stored summary so old reports still render and verify.

**Tech Stack:** Drizzle + Postgres (PGlite tests), Next.js server actions, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-06-balance-adjustment-types-design.md`

## Global Constraints

- Types: `order_correction | compensation | cash_payout | other`. compensation > 0, cash_payout < 0, the others ±. order_correction needs an order reference belonging to the customer.
- Owner only, reason 3–200 chars, balance never below zero, audited (unchanged).
- Net profit = order profit + other income − expenses − corrections − compensation. Cash payouts are not in profit.
- Reports stored before this change render and verify exactly as before.
- Customer text in en, ru, zh, ja.

## Review Focus

1. An order reference typed in lower case or with spaces (`lx-abcd`) → accepted after trim/upper-case. → Task 1 test.
2. A second correction on the same order → allowed (index narrowed). → Task 1 test.
3. ATM remainder credit for an order that already has a correction → still credited once (index still guards non-adjustment kinds). → Task 1 test.
4. An old stored report (summary with `adjustmentsIdr`) uploaded to Verify → no differences. → Task 2 test.
5. Admin submits the form without choosing a type → refused with a clear message, nothing written. → Task 3 (zod in the action).

---

### Task 1: Data and rules

**Files:** `packages/db/src/schema.ts`, new migration `packages/db/drizzle/0010_*.sql`, `packages/db/src/balance.ts`, test `packages/db/src/balance.test.ts`.

**Interfaces — Produces:**
- `ADJUSTMENT_TYPES = ["order_correction", "compensation", "cash_payout", "other"] as const`, `type AdjustmentType`.
- `adjustBalance(db, customerId, amountIdr, reason, actor, opts: { type: AdjustmentType; reference?: string } = { type: "other" }): Promise<void>` — `BalanceError("INVALID_INPUT")` on a sign/type mismatch or missing reference; `BalanceError("NOT_FOUND")` when the reference is unknown or another customer's. Audit detail adds `type` and `reference`.
- `listEntries` rows gain `adjustmentType: AdjustmentType | null`.

- [ ] Failing tests: compensation `-100` refused, `cash_payout` `+100` refused; order_correction without reference refused, with another customer's reference → `NOT_FOUND`, with ` lx-… ` (lower case, spaces) accepted and `listEntries` shows its `reference` and `adjustmentType`; two corrections on one order both stored; a completed ATM order's remainder still credited once after a correction on it; default call stores `other`.
- [ ] Schema: `adjustmentType: text("adjustment_type")`; check `kind <> 'adjustment' OR adjustment_type IN (...)` and `kind = 'adjustment' OR adjustment_type IS NULL`; unique index `balance_order_kind` where `order_id is not null and kind <> 'adjustment'`. Generate migration; append `UPDATE balance_entries SET adjustment_type = 'other' WHERE kind = 'adjustment';` before the check constraint is added (reorder statements by hand if drizzle puts the check first).
- [ ] Implement; run `npx vitest run --root packages/db` → all pass. Commit `feat(db): typed balance adjustments`.

### Task 2: Finance and reports

**Files:** `packages/db/src/finance.ts` (+ test), `apps/web/src/lib/server/reports/labels.ts`, `xlsx.ts`, `pdf.tsx`, `verify.ts` (+ `verify.test.ts`), `fixture.ts`, `apps/web/src/app/admin/finance/page.tsx`, `apps/web/src/app/admin/finance/verify/page.tsx`.

**Interfaces — Produces:**
- `FinanceSummary`: remove required `adjustmentsIdr`, add `correctionsIdr`, `compensationIdr`, `cashPaidIdr` (strings) and optional legacy `adjustmentsIdr?: string`.
- `summaryRows(s: FinanceSummary): Array<[label: string, key: keyof FinanceSummary]>` in labels.ts — legacy rows (current `SUMMARY_ROWS`, unchanged labels) when `s.adjustmentsIdr !== undefined`, else new rows replacing "Balance adjustments" with "Balance corrections" (`correctionsIdr`), "Compensation to customers" (`compensationIdr`), "Balances paid in cash (not profit)" (`cashPaidIdr`). The net-profit note in `METHOD_NOTES` names corrections and compensation. All four `SUMMARY_ROWS` users call `summaryRows(p.summary)`.

- [ ] Failing tests: finance — after a `cash_payout` of −10000 net profit is unchanged and `cashPaidIdr = "-10000"`, liability drops by 10000; a compensation of 10000 lowers net profit by 10000. verify — a fixture report whose summary has `adjustmentsIdr` (and no new keys) renders to xlsx and verifies with zero differences.
- [ ] Implement (three filtered sums by `adjustment_type`); finance page tiles: "Corrections", "Compensation", "Paid in cash from balances" with hints; run db + web tests → pass. Commit `feat(finance): split balance adjustments by type; cash payouts no longer count as profit`.

### Task 3: Admin form and customer history

**Files:** `apps/web/src/app/admin/actions.ts`, `apps/web/src/app/admin/customers/[id]/page.tsx`, `apps/web/src/app/api/account/route.ts`, `apps/web/src/components/account/ledger.ts` (+ test), `useAccount.ts`/`ledger.ts` `Entry` type, dictionaries ×4.

**Interfaces — Consumes:** Task 1 `adjustBalance(..., opts)`, `listEntries().adjustmentType`.
**Produces:** `Entry.adjustmentType: AdjustmentType | null`; dictionaries `account.adjustmentTypes: { order_correction: "Correction for {ref}", compensation: "From LocaX", cash_payout: "Paid to you in cash", other: "Correction by LocaX" }` (translated); `entryText` uses it for `kind === "adjustment"`.

- [ ] Failing test (`ledger.test.ts`): `entryText({ kind: "adjustment", adjustmentType: "cash_payout", note: "paid at the office", reference: null }, en.account)` → `"Paid to you in cash: paid at the office"`; order_correction with reference `LX-ABCD` → `"Correction for LX-ABCD: …"`; null type → `"Correction by LocaX: …"`.
- [ ] Action: zod `type` enum required, `reference` required only for order_correction; flash the `BalanceError` message. Form: radio group of the four types with one-line hints (order correction ±, compensation +, cash −, other ±), reference input (always rendered, labelled "Order reference (order corrections only)"), panel description updated. Ledger list: label per type, order reference linked (already joined).
- [ ] API entries add `adjustmentType`; run web tests + typecheck → pass. Commit `feat(admin): typed balance adjustments in the form, the ledger and the customer's history`.

### Task 4: Ship

- [ ] `npm run typecheck && npm test && npm run e2e`; final review; merge to master; `bash deploy/server/deploy.sh`; `git push origin master:main`; check Admin > Finance and a customer page on control.loca.exchange.
