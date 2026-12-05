# Admin finance: summary, profit and cash book

Date: 2026-12-05. Status: approved by the user on 2026-12-05.

## Intent

The client wants Admin to show what the business earned. That means:
- a summary of transactions per period;
- the real profit;
- a book of other expenses and income.

The user's rule is that **USDT value is recorded automatically at transaction time, with no manual entry**. Manual entry leaves room for mistakes.

## Goals

- **Global bookkeeping** for the whole business across every payout method (cash, bank, e-wallet, ATM), not an ATM feature. ATM is one service among four and is currently switched off; nothing here depends on it.

- Profit per completed order based on the market value of the USDT actually received, captured automatically.
- Profit split into its parts:
  - margin at the quote rate (spread, service fee, network fee, minus promo);
  - the rate difference between the quote and the deposit.
- **Rate risk** (user's choice, option 3): the change in value between the deposit and the payout, shown on its own line and **not** counted in profit.
- A cash book for costs and income the system cannot know about (rent, ads, courier wages, ATM/bank charges and so on).
- Period summary: today, the last 7 days, this month, or a custom date range, in WITA (Asia/Makassar), plus CSV export.

## Non-goals and anti-goals

- No tracking of when or where the client sells USDT. The deposit-time market value is the reference, by design.
- No manual entry of USDT sales.
- No double-entry accounting system, tax report or invoicing.
- **Anti-goal:** a cash-book entry that can be silently edited or deleted. Corrections are reversing entries.
- **Anti-goal:** profit that counts the same rupiah twice. Customer balance is a liability, not a cost, until it is paid out.

## Rate snapshots (automatic)

New nullable columns on `orders`:
- `deposit_rate_idr` numeric(20,4), `deposit_rate_at` timestamptz;
- `complete_rate_idr` numeric(20,4), `complete_rate_at` timestamptz.

How they are filled:
- **`recordDeposit` (when the admin records the deposit):** calls `deps.getRate()`, the same worker feed quotes use, and stores the rate.
  - If the feed fails or the rate is not live, the deposit is still recorded and the column stays null. The admin action already runs in the web app, so the deps are available.
- **Transition to `COMPLETED`:** takes the live rate the same way and stores `complete_rate_idr`.
  - If `deposit_rate_idr` is still null, it is filled with the same rate (its fallback).
  - The feed failing never blocks completion.
- **Orders from before this feature (or with both snapshots null):** the quote `rate_idr` is used, and the row is flagged **estimate** in the UI.
- Snapshots are written once and never changed (a requote happens before the deposit is final, so it does not touch them).

## Profit (per COMPLETED order, period = `completed_at` in WITA)

```
usdt      = deposit_received_usdt (fallback usdt_to_send)
cost      = payout_idr − balance_used_idr + courier_fee_idr   // balance used was already a cost when credited; the business pays the courier
value     = usdt × deposit_rate                  // deposit_rate falls back as above
margin    = usdt × rate_idr − cost               // what the quote earned
rate_diff = usdt × (deposit_rate − rate_idr)     // quote → deposit
profit    = margin + rate_diff = value − cost
rate_risk = usdt × (complete_rate − deposit_rate)  // shown, NOT in profit; null if no complete_rate
```

- Balance only arises from ATM remainders (ATM is currently off), but the rule is general: for an ATM order, `payout_idr` already contains the remainder credited to the balance. So the remainder counts as a cost when the order completes, and a later withdrawal is not a cost: it only reduces the liability.
- For display, the margin is also broken into its spread, service fee, network fee and promo totals (sums of the stored order columns).
- Courier fee: a cost of the order (user, 2026-12-05: the business pays the courier). `cost = payout_idr − balance_used_idr + courier_fee_idr`, and the summary shows the courier total.
- Only `COMPLETED` orders count. REFUNDED, REJECTED, EXPIRED and CANCELLED orders contribute nothing; their count is shown.
- All arithmetic happens in SQL numeric or decimal.js. No floats. Rupiah values are rounded half-up once, per order.

## Cash book

New append-only table `cash_entries`:
- `id` uuid;
- `occurred_on` date (WITA);
- `direction` `in | out`;
- `category` text (checked list);
- `amount_idr` numeric(24,0) > 0;
- `note` text (required, max 200);
- `reverses_id` uuid null, references cash_entries, unique;
- `created_by` text;
- `created_at`.

Rules:
- No update or delete. "Void" creates a reversing entry: same amount, opposite direction, `reverses_id` set, note "Koreksi: …".
- An entry can be reversed once, and a reversal cannot itself be reversed.
- Every create or void is written to `audit_log`.
- Categories (my call, easy to change): Out: `operational`, `courier`, `bank_atm_fees`, `salary`, `marketing`, `other`. In: `capital`, `other_income`.
  - `capital` (owner's capital injection) is shown, but **excluded** from net profit.
- Customer-balance adjustments (`balance_entries.kind = adjustment`) are shown on their own line. A positive adjustment is a cost, a negative one is income. They are not copied into the cash book.

## Summary page `/admin/finance`

- Period picker (Today / 7 days / This month / Range), all through query params (`?from=&to=`), server-rendered.
- **Tiles:**
  - completed orders;
  - USDT volume;
  - payout;
  - order profit (margin + rate difference);
  - cash-book in and out;
  - balance adjustments;
  - **net profit** = order profit + cash in (excluding capital) − cash out − adjustments;
  - rate risk (separate, labelled "not counted in profit");
  - outstanding customer balance (liability, current, not tied to the period).
- **Breakdown:** spread, service fee, network fee, promo, rate difference.
- **Per payout method:** a row per method (cash, bank, e-wallet, ATM) with orders, USDT, payout and profit, so the global total can be read by service. A method with no orders in the period shows zeros (a switched-off method still shows its history).
- **Order table:** reference, completed time, USDT, quote rate, deposit rate, payout, profit, rate risk, plus an "estimate" badge. Paginated, newest first.
- **Cash book:** an entry form (owner only) and a list for the period with a Void button.
- **CSV export:** `/admin/finance/export?from=&to=` with orders and cash entries (two sections), owner only.

## Permissions

New actions `finance.read` and `finance.write`, **owner only** (my call: profit is business-sensitive). Operators and viewers do not see the nav item.

## Approaches considered

1. Rate locked at the deposit only.
2. Rate locked at completion only.
3. **Both: profit at the deposit, rate risk deposit → payout shown separately. Chosen by the user.**

A manual USDT-sales log (the earlier option B) was rejected by the user: it leaves room for input mistakes.

## Left to the builder

- Query shape: one aggregate SQL per tile group is fine, at this volume.
- Table styling follows the existing admin `_ui.tsx`.
- The test design: unit tests for the profit maths on PGlite; a live e2e test for the page, the cash entry and the void.
