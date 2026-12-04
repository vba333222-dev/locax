# Promo coupons: design

Date: 2026-12-05. Status: waiting for approval.

## Intent

The owner wants coupons to win new customers: a cut of the service fee, plus other promos. Coupons are made in Admin: a promo has a title written by the owner, and its codes are generated there. Real-money ordering is open, so a coupon moves real money from day one.

## Goals

- **Admin creates a promo:**
  - a title shown to customers, e.g. "Welcome Bali";
  - a value, either a **percentage** or **IDR**;
  - a minimum amount in USDT;
  - an optional end date;
  - an optional total quota.
- **Admin generates codes for a promo:**
  - **one shared code** (typed, e.g. `WELCOME`, or random), or
  - **a batch of unique single-use codes**, with a copy-all list and a CSV download.
- **The customer enters a code in the calculator.** The promo shows as its own line and the payout updates. The code carries into the order form, and the server checks it again and locks the discount into the order.
- **"New customer":** a promo can be used **once per contact**, i.e. per email or WhatsApp as typed in the order form, normalised.
- **Quota and single-use codes:** an order that expires, is cancelled, is rejected or is refunded gives its use back.
- **Admin can switch a promo off at any time.** Every create or change is in the audit log. Orders show the promo in Admin.
- **Copy:** the word "Rupiah" becomes **"IDR"** across the site, in all four languages.

## Non-goals

- Customer accounts.
- Stacking several coupons on one order.
- Coupons for courier fees or spread.
- Referral tracking and promo analytics beyond "uses / quota".

## Anti-goals

- A coupon that is guessable or brute-forceable.
- A discount shown in the calculator that the server then refuses silently.
- A promo that changes after an order was created.
- An IDR bonus bigger than the order is worth.

## Approaches

The owner picked this one ("buat opsi persentase dan opsi IDR").

**A. Promo with codes (picked).**
- The promo holds the rules; codes are just keys to it.
- One shared code suits social media; a batch of unique codes suits handing out per person.

**B. Code-only coupons (rejected).**
- Each code would carry its own value and limits.
- Simpler tables, but editing a campaign means editing every code, and the title would repeat on each one.

**C. Percentage of the whole payout (rejected).**
- Too costly on large amounts and easy to abuse.
- The percentage option applies to the **service fee**. The IDR option is a fixed amount.

## Design

### Value types

- **`percent`** (1–100):
  - That percentage of the **service fee** comes back to the customer. 100 means a free service fee.
  - Rounded **down** to whole IDR, so the line is never more than what is given.
- **`idr`** (≥ 1):
  - A fixed IDR amount added to the payout.
  - It is capped at the service fee plus spread of that quote. This way a promo never pays more than LocaX earns on the order. *(Builder's call, noted for the owner.)*
- **Effect on the payout:** the promo amount is **added to the payout** in every fee mode. It is shown as its own line, e.g. "Welcome Bali  +IDR 330,000".
  - In ADD_PERCENT mode (service fee paid as extra USDT) it is also added to the payout. The USDT to send does not change.

### Pricing engine (`@locax/pricing`)

- `QuoteInput` gains `promo?: { kind: "percent" | "idr"; value: string }`.
- `QuoteBreakdown` gains `promoIdr: string` ("0" without a promo).
- The payout is computed as `… − spread − network + promoIdr`.
- The minimum USDT of the promo is checked outside the engine (by the server and the calculator).

### Data (`@locax/db`, one migration)

**`promos` table:**

| Column | Notes |
|---|---|
| `id` | |
| `title` | 3–60 characters |
| `kind` | `percent` \| `idr` |
| `value` | numeric |
| `min_usdt` | numeric, default 0 |
| `expires_at` | nullable |
| `max_uses` | nullable |
| `per_contact_once` | bool, default true |
| `active` | bool |
| `created_by` | |
| `created_at` | |

**`promo_codes` table:**

| Column | Notes |
|---|---|
| `code` | PK, uppercase |
| `promo_id` | |
| `single_use` | bool |
| `created_at` | |

**`orders` gains:**
- `promo_code` (nullable);
- `promo_id` (nullable);
- `promo_title` (snapshot);
- `promo_idr` (numeric, default 0).

**Counting:** a use is an order with that promo (or code) whose status is **not** EXPIRED, CANCELLED, REJECTED or REFUNDED.

**`checkPromo(db, code, usdt, contact?)`** returns either `{ ok, promo }` or a reason:
- `UNKNOWN` (also for an inactive promo, so active codes cannot be probed);
- `EXPIRED`;
- `USED_UP` (quota or single-use);
- `MIN_AMOUNT` (with the minimum);
- `ALREADY_USED` (per contact, only when a contact is given).

**`createOrder`** accepts `promoCode`:
- It runs `checkPromo` **inside the order's transaction**, with a row lock on the promo, so two orders cannot take the last use.
- A failed check refuses the order with `PROMO_INVALID` and the reason. It never silently drops the promo.

**Contact normalisation:**
- lower case;
- spaces, dashes and dots removed from phone-like values;
- a leading `+62` or `62` mapped to `0`.

### Code format

- **Random codes:** `XXXX-XXXX` from the Crockford alphabet, 40 bits, using `crypto.randomInt`.
- **Typed shared codes:** 4–20 characters, A–Z, 0–9 and `-`, stored uppercase.
- **Uniqueness** is enforced by the primary key. On a clash the generator tries again.
- **Batch size:** 1–500 codes per generate.

### API

- **`POST /api/promo/check`** with `{ code, usdt }`:
  - Returns `{ title, kind, value, minUsdt }` or `{ error: reason }`.
  - Same-origin only. Rate limited to 20 per minute per IP, against guessing.
  - No contact check here; that one happens at order time.
- **`POST /api/orders`:** optional `promoCode`. An invalid one gives 400 `PROMO_INVALID` with the reason. The order form shows the reason next to the code.
- **The public order and `/api/config`** include the promo line and title of the order, or nothing.

### Customer UI

- **Calculator:**
  - Under the payout breakdown there is a quiet "Have a promo code?" disclosure. Opening it shows a field and an **Apply** button.
  - On success, a green line appears in the receive card, "🎟 Welcome Bali  +IDR 330,000", with a Remove (×) control. The payout rolls up, and the fee bar shows a promo segment.
  - Errors appear inline, in plain words, e.g. "This code needs at least 50 USDT."
  - The code goes into the order link (`?promo=CODE`).
- **Order form:**
  - The ticket shows the promo line.
  - If the server refuses the code at submit (used up meanwhile, or already used by this contact), the form says so next to the ticket and offers **"Continue without the promo"**. It never submits without the customer's consent.
- **Order status page and fee board:** the promo line, when there is one.
- **Copy:** in all four languages. Reasons are said kindly and say what to do next.

### Admin UI (Dusk)

- **New sidebar section: Promos.**
  - **List:** title, value ("100% of service fee" / "IDR 50,000"), uses / quota, ends, status pill, and an **On/Off** control.
  - **Create form:** title, type (percent | IDR), value, minimum USDT, end date, quota, once per contact (on by default), and codes (shared, typed or random | batch of N unique). After creating, it goes to the promo page.
  - **Promo page:**
    - the rules;
    - codes with use status (used / free) and copy buttons;
    - **Copy all** and **Download CSV**;
    - **Generate more codes**;
    - **Switch off**;
    - the orders that used it.
- **Order detail:** the promo title, code and amount in the quote.

### "Rupiah" → "IDR"

Every customer-facing use of the word for Rupiah in en, ru, zh and ja becomes "IDR". Examples:
- "Turn Your USDT Into IDR."
- "See your IDR in seconds"

Amounts already print as "Rp…" and stay so; only the word changes.

## Constraints

- Same stack and system as the rest: Dusk, tests first, live e2e for anything touching orders.
- Admin actions need `settings.write` (owner) to create or change promos. Operators and viewers can see them.
- A promo never changes a locked quote.

## Calls made while checking the design (owner may override)

- **Demo mode:** without a database there is no promo check, so the "Have a promo code?" disclosure is hidden.
- **Requote:** when an order is requoted (a late deposit), the promo recorded on the order is applied again with the values it was locked with. It applies even if the promo has since been switched off. The order also stores the promo's kind and value.
- **FIXED fee mode:** a percentage promo applies to the fixed service fee.

## Left to the builder

- Exact copy wording.
- The icon for the promo line.
- CSV column order: code, single-use, used, created.
