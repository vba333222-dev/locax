# Customer accounts, balance and history: design

Date: 2026-12-05. Status: waiting for approval (builder check done).

## Intent

A cardless ATM pays out only whole banknotes. The small amount left over (for example Rp12,050 of Rp18,012,050) belongs to the customer, and the owner wants it kept for them as a **balance** in a LocaX account, not lost and not rounded away. The client's legal team handles the regulatory side (stored value); this work builds the website only.

Customers can therefore sign up and sign in. In their account they see their balance, every movement of it, and their orders. They can **use the balance in their next order** or **withdraw it** to a bank or e-wallet ("saldo sisa tetap hak pemilik saldo").

## Decisions by the owner

- The balance can be used in a later order **and** withdrawn.
- Sign-in is by an **email one-time code (OTP)**. Auth is **Clerk**, and the emails are sent through **Resend**.
- The balance is kept as a **ledger** (1A): one unchangeable row per movement, and the balance is their sum.
- Sign-in screens are **our own, in the Dusk style** (2A), built on Clerk's hooks, not Clerk's prebuilt components.

## Goals

1. **Sign up / sign in** with an email and a 6-digit code, in 4 languages. No passwords.
2. **ATM orders show the split at quote time:** "ATM: Rp18,000,000 · Rp12,050 to your LocaX balance". The remainder is credited when the order is **completed**.
3. **Account page:** balance, history (credits, uses, withdrawals, adjustments) and the customer's orders.
4. **Use the balance:** a "Use my balance (Rp12,050)" switch in the order form adds the balance to the payout.
5. **Withdraw:** the customer requests a withdrawal to a bank or e-wallet. An admin pays it out by hand and marks it paid, or rejects it.
6. **Admin:**
   - a Customers page with balances and ledgers, and manual adjustments (with a reason, audited);
   - a Withdrawals queue;
   - order detail shows the account, the ATM amount, the remainder and any balance used.

## Non-goals

- Passwords, social sign-in, phone/SMS sign-in.
- Topping up the balance with money; peer-to-peer transfers; interest.
- Automatic payouts of withdrawals (they stay manual).
- Order-status email notifications (Resend could do them later).
- Deleting an account from the website (a request goes through support).

## Anti-goals (failure even if it "works")

- A balance that can go negative, or be spent twice by two requests at once.
- A balance that changes with no ledger row explaining it.
- Money stored in Clerk metadata or any other third-party store.
- A customer losing their remainder because an order was cancelled, edited or requoted.
- The site breaking, or showing sign-in, when Clerk or the database is not configured (demo mode).

## Approaches considered

**Balance storage**
- **A. Ledger (picked).** An append-only `balance_entries` table; the balance = SUM(amount). The history is complete by construction and cannot drift.
- **B. A balance column plus a history table (rejected).** Two sources of truth that can disagree.
- **C. Clerk user metadata (rejected).** Money with a third party, and no database transaction.

**Sign-in UI**
- **A. Our own Dusk screens on Clerk hooks (picked).** Two steps, matches the site.
- **B. Clerk's `<SignIn/>` restyled (rejected).** Faster to build, but it looks like Clerk.

**OTP delivery:** in the Clerk Dashboard, "Delivered by Clerk" is switched off for the verification-code templates. Clerk then sends an `email.created` webhook carrying `otp_code`, and our endpoint sends the email through Resend. This is the delivery path the owner asked for, and it is supported by Clerk.

## Design

### Identity

- **Clerk** owns sign-in: email + email code, sign-in and sign-up. Bot protection stays on.
- **`customers` table** (ours):
  - `id`
  - `clerk_user_id` (unique)
  - `email`
  - `created_at`

  The row is created lazily, the first time a signed-in user calls an account API. This needs no `user.created` webhook.
- **`proxy.ts`** is wrapped in `clerkMiddleware`. The existing admin cookie redirect is kept exactly as it is. The admin keeps its own auth (password + TOTP) and never uses Clerk.
- **Server helper `currentCustomer()`:** Clerk `auth()` → our customer row, or null.

### Ledger

**`balance_entries` table:**

| Column | Notes |
|---|---|
| `id` | |
| `customer_id` | |
| `amount_idr` | signed numeric(24,0), never 0 |
| `kind` | see below |
| `order_id` | nullable |
| `withdrawal_id` | nullable |
| `note` | |
| `actor` | `system`, `customer` or the admin's email |
| `created_at` | |

**Kinds:**
- `atm_remainder` (+): credited when an ATM order moves to COMPLETED.
- `order_use` (−): taken when an order that uses the balance is **created**.
- `order_use_return` (+): given back when that order is EXPIRED, CANCELLED, REJECTED or REFUNDED (the existing `PROMO_RELEASED` set).
- `withdrawal` (−): taken when a withdrawal is **requested**.
- `withdrawal_return` (+): given back when a withdrawal is rejected.
- `adjustment` (±): by an owner, with a required reason.

**Rules:**
- Rows are never updated or deleted.
- Every debit runs in a transaction that locks the customer row (`SELECT … FOR UPDATE`) and checks SUM(amount) ≥ debit, so the balance never goes negative.
- Each order or withdrawal gets at most one credit and one return. This is enforced by partial unique indexes, e.g. `(order_id, kind)`, so a retry cannot double-credit.

### ATM split

- **New setting `atm_note_idr`** (Admin → Settings), default **100,000**: the banknote multiple the ATM pays. The banknote is set in Admin because some ATMs only hold Rp100k notes.
- **At quote time** (calculator, order form, status page) the remainder is computed as `remainder = payout mod atm_note_idr`, and `atm = payout − remainder`.
- **Orders gain columns:**
  - `atm_idr`
  - `remainder_idr`
  - `balance_used_idr` (default 0)
  - `customer_id` (nullable)

  All are locked with the quote. A requote recomputes `atm`/`remainder` from the new payout. `balance_used_idr` is kept.
- **ATM orders require a signed-in customer.** The order form asks the customer to sign in first, keeping their quote: sign-in returns to the same URL.
- **If `atm` would be 0** (the payout is below one banknote), the ATM method is refused for that amount with a plain message.
- **On COMPLETED,** `remainder_idr > 0` is credited as `atm_remainder`.
- **ATM orders created before this ships** have no account and no split. They keep today's behaviour (the full payout, handled by the operator) *(builder's call)*.

### Using the balance

- The order form shows a **"Use my balance (Rp12,050)"** switch when the customer is signed in, has a balance above 0 and the database is live.
- **Whole balance only** (builder's call: there is no amount picker, so it stays simple).
- **Order creation:**
  - the server locks the customer;
  - it takes the current balance as `balance_used_idr`;
  - it writes `order_use` (−);
  - payout = quote payout + balance_used. For ATM, the split is computed on that total.
- **A released order** writes `order_use_return`.
- **Every view of the quote** shows the line: "From your LocaX balance +Rp12,050".
- **The balance part is plain money** *(builder's call)*:
  - no service fee, spread or promo percentage applies to it;
  - it does not count toward order minimums or maximums or promo minimums;
  - it can be used with every payout method.
- **An expired order that is revived** (a late deposit, then a requote) *(builder's call)*:
  - the balance was already returned on EXPIRED, so the requote sets `balance_used_idr` to 0;
  - the customer keeps the money in their account and can use it next time;
  - this way balance cannot be spent twice. The unique index stays one `order_use` and one `order_use_return` per order.

### Withdrawals

- **`withdrawals` table:**

  | Column | Notes |
  |---|---|
  | `id` | |
  | `customer_id` | |
  | `amount_idr` | |
  | `method` | `bank` or `ewallet` |
  | `details_enc` | encrypted with the same AES-GCM as order payout details |
  | `status` | `REQUESTED`, `PAID` or `REJECTED` |
  | `admin_note` | |
  | `paid_ref` | |
  | `created_at` | |
  | `decided_at` | |
  | `decided_by` | |

- **The customer chooses** an amount (minimum: setting `withdraw_min_idr`, default **10,000**; maximum: the balance), the method (the same bank and e-wallet lists and logos as the order form) and the account details.
- **On request,** `withdrawal` (−) is written straight away, which holds the money.
- **One open request at a time** per customer (builder's call).
- **Admin queue:**
  - **Mark paid** (transfer reference + note), or
  - **Reject** (reason, shown to the customer), which writes `withdrawal_return`.
- **No withdrawal fee.**
- Every decision goes to the audit log.

### Customer UI (Dusk, all 4 languages)

- **`/[locale]/sign-in`:** step 1 asks for the email, step 2 for the 6-digit code (one-time-code autocomplete, paste, resend after 30 s), with friendly errors.
  - If the email is new, the same screen signs the person up (Clerk sign-up with an email code) without a separate page.
  - A `redirect` query parameter brings the customer back to where they were (e.g. the order form with their quote).
- **`/[locale]/account`:**
  - a balance card with "Withdraw" and "Use in my next exchange" (which links to the calculator);
  - the history (date, plain-language description, ±amount, with a link to the order);
  - the orders (reference, status, payout);
  - a withdrawal form or the open request's status;
  - sign out.
- **Navbar:** a "Sign in" link, or an account chip (initial + balance) when signed in.
- **Track page:** a signed-in customer's orders appear there too.
- **Demo mode** (no database or no Clerk keys): no sign-in links, the ATM method works as today with no split and the account pages 404.

### Email (Resend)

- **`POST /api/webhooks/clerk`:** verified with Clerk's `verifyWebhook` (Svix signature). It handles `email.created` for the verification-code templates.
  - It sends our own short template through Resend: the LocaX logo, the code in large digits, "valid 10 minutes", and an "if this wasn't you" line.
  - From address: `LocaX <login@loca.exchange>`.
- **The email is in English** (builder's call: Clerk's payload carries no reliable locale).
- **The endpoint** is rate limited and returns 200 for event types it ignores. A Resend failure returns 500, so Clerk retries.

### Admin (Dusk)

- **Customers:** search by email; each customer's balance, ledger, orders and withdrawals.
  - **Adjustment form:** owner only (`settings.write`), signed amount and required reason.
- **Withdrawals:** a queue of REQUESTED withdrawals, with a nav badge like the orders' "waiting" badge. Revealing the payout details uses the existing `payout.read` permission.
- **Order detail:**
  - the customer email (linked to the customer);
  - for ATM, "ATM Rp18,000,000 · remainder Rp12,050 → balance" (credited / pending);
  - "Balance used +Rp12,050" in the locked quote.
- **Settings:** `atm_note_idr` and `withdraw_min_idr`.

### Security and config

- **CSP:** allow the Clerk Frontend API domain (`clerk.loca.exchange` in production, `*.clerk.accounts.dev` in development) in script-src and connect-src. Allow `challenges.cloudflare.com` in script-src and frame-src for Clerk's bot protection. Allow `worker-src blob:` if Clerk needs it. Nothing else is opened.
- **Environment variables:**
  - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
  - `CLERK_SECRET_KEY`
  - `CLERK_WEBHOOK_SIGNING_SECRET`
  - `RESEND_API_KEY`
  - `EMAIL_FROM`

  They go in `/etc/locax/web.env`, never in the repo.
- **Account APIs** are same-origin and need a Clerk session. A customer can only read their own rows.
- **The client's part:**
  - a Clerk production instance with the loca.exchange DNS records (CNAMEs);
  - a Resend account with loca.exchange verified (DNS);
  - in Clerk, "Delivered by Clerk" switched off on the verification-code templates and the webhook endpoint added.

## Constraints

- Same stack and conventions: Next 16 App Router, drizzle with migrations, PGlite tests, Dusk, 4 dictionaries, tests first, and live e2e for anything touching orders.
- Real-money ordering is open. The ledger changes need unit tests for concurrency (a double-spend attempt), release and returns, and requotes.
- E2E sign-in uses Clerk's test mode (`+clerk_test` emails, code 424242) on a development instance, once the client provides its keys. Until then, account APIs are tested with an injected auth function.

## Left to the builder

- Exact copy and email template styling.
- Table and column names beyond those above, and index details.
- The layout of the account page within Dusk.
- Whether the calculator previews the balance line before the order form (nice to have).
