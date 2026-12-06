# Balance adjustments with a type (design)

Date: 2026-12-06. Status: awaiting approval. Size: small change.

## Why

"Adjust balance" (owner only, on Admin > Customers > a customer) is the only way to change a balance by hand. Today every adjustment is one undifferentiated "Correction by LocaX", and the finance summary subtracts all of them from net profit. LocaX is not live yet, so this is the moment to make the four expected cases distinct:

1. The ATM remainder of a **completed** order was wrong (a completed order cannot change any more).
2. **Compensation / goodwill** from LocaX: a cost.
3. A balance **paid out in cash** outside the withdrawal flow: money leaving, not a cost and not income.
4. **Other**: the safety net for what nobody foresaw.

Bug found while designing: a cash payout entered today as a negative adjustment *raises* net profit (profit − (−x)), although the money left. Type 3 fixes that.

## Approaches (chosen: A)

- **A. A required type on the adjustment form (chosen).** One form, one column; finance and the customer's history read the type.
- B. A + a "paid in cash" action in the Withdrawals flow. Tidier audit for cash, but a second flow for a case that may stay rare. Can come later.
- C. Remove adjustments, build a flow per case. Rejected: no safety net, and completed orders could never be corrected.

## Design

**Data.** `balance_entries.adjustment_type text`: `order_correction | compensation | cash_payout | other`; required when `kind = 'adjustment'`, null otherwise (check constraint). Existing adjustment rows become `other` in the migration. An order correction stores the order in `order_id`; the unique index on `(order_id, kind)` is narrowed to exclude `adjustment`, so one order can be corrected more than once.

**Rules** (`adjustBalance` in packages/db, owner only as today, reason always 3–200 chars, balance never below zero, always audited):
- `order_correction`: ± amount; an order **reference** is required and must belong to this customer.
- `compensation`: amount must be positive.
- `cash_payout`: amount must be negative.
- `other`: ± amount.

**Admin form.** A type choice (radio group) above amount and reason; the reference field appears for `order_correction`. The ledger list on the customer page shows the type and links the order.

**Customer history** (4 languages):
- order_correction: "Correction for {ref}" + reason
- compensation: "From LocaX" + reason
- cash_payout: "Paid to you in cash" + reason
- other: "Correction by LocaX" + reason (as today)

**Finance summary and reports.** `adjustmentsIdr` is replaced by `correctionsIdr` (order_correction + other), `compensationIdr` and `cashPaidIdr`. Net profit = order profit + other income − expenses − corrections − compensation. Cash payouts are not in profit; they show as their own line ("Balances paid in cash") next to the balance liability. Reports frozen before this change keep rendering: the report labels read `adjustmentsIdr` when the new fields are absent.

## Non-goals

A cash action in Withdrawals (approach B), approval by a second person, amount caps.

## Tests

- db: each type's sign rule; order reference required, unknown or another customer's reference refused; two corrections on one order allowed; migration marks old rows `other`.
- finance: a cash payout leaves net profit unchanged and lowers the liability; compensation lowers net profit.
- reports: a stored report with only `adjustmentsIdr` still renders.
- customer history text per type (unit test of `entryText`).

## Left to the builder

Exact admin wording, the radio layout, the four-language customer text within the lines above.
