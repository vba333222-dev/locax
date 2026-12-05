# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

International visitors in Bali (and Indonesia more widely) who hold USDT and need Rupiah, mobile first. Design for the short-stay first-timer on a phone, who may need cash soon and may not know crypto terms, without slowing down long-stay repeat users who want rate, fees and speed of use. The first-timer is served by the beginner guide (`/guide`) before ordering.

Secondary: operator staff using `/admin` to verify deposits, pay out and manage pricing.
- Dashboard insights (owner and finance): business growth with the change against the previous period, a busy-hours heatmap (WITA), order outcomes, service mix and order size, as hand-built animated SVG charts with tooltips, keyboard reading and table views.
- Owner bookkeeping in `/admin/finance` (owner only), for every payout method: profit per completed order from the USDT received at the market rate locked automatically when the deposit is recorded, the rate risk until payout shown apart, an append-only cash book for other expenses and income, and CSV export. Reports are frozen on the server with a number and a SHA-256 fingerprint, downloadable as Excel (for finance staff) and PDF (for the owner), and any exported Excel file can be checked against the server record, value by value. A `finance` admin role keeps the books without order or settings access.

## Product Purpose

Convert USDT to Indonesian Rupiah, paid out by cash delivery, bank transfer or e-wallet. Success: a visitor understands what they will receive, creates an order, sends USDT on the right network and gets their Rupiah.

## Positioning

Cash delivered where you are staying, with the full price visible before you commit. No Indonesian bank account needed for cash; rate, service fee, network fee and courier fee are separate lines; if there is no fresh market rate, quotes pause instead of guessing.

## Operating Context

- Flow: calculator, order with locked time-limited quote, send USDT to the shown address on the selected network, manual verification, payout, tracking by reference and private link. An order can be found again on `/track` by its reference; orders created on a device are remembered on that device only (reference and time, nothing else). There is no lookup by name or contact.
- Rates come from Indodax and Tokocrypto order books via the backend.
- Deposit matching and payouts are manual. No customer notifications; the order page polls.
- English default, plus Russian, Simplified Chinese and Japanese (Indonesian removed 2026-12-01).

## Capabilities and Constraints

- Real-money ordering is off by default (two independent switches). See `docs/GO_LIVE_CHECKLIST.md`.
- Cash delivery covers Kuta and Denpasar only (decided 2026-12-04) and depends on couriers.
- **Customer accounts (2026-12-05):**
  - Sign-in is by email code (Clerk, codes sent through Resend), with no passwords.
  - A cardless ATM pays whole banknotes (Admin setting, default Rp100,000). The remainder is credited to the customer's **LocaX balance** when the order completes.
  - The balance belongs to the customer. They can add it to a later order (whole balance, no fees on it) or withdraw it to a bank or e-wallet; an admin pays withdrawals by hand.
  - Every movement is an unchangeable ledger row.
  - ATM needs an account; other methods do not.
  - Accounts stay off until the Clerk and Resend keys are set (`deploy/server/README.md`). The client's legal team owns the stored-value question.
- No claims of licensing, approval, official status, guaranteed speed or "instant" anything. USDT is not presented as a way to pay for goods and services in Indonesia.
- Plain English; explain any crypto term.
- Existing codebase: Next.js, React, Tailwind (`apps/web`), admin in the same app.
- Undecided: KYC thresholds, licensing and company details, contact details, legal text (templates pending counsel).

## Brand Commitments

- Name: LocaX ("Loca", local, plus "X", exchange). This is the only fixed identity element.
- Visual identity (2026-12-04): "Dusk", see `DESIGN.md`. A mark of two crossing strokes (mist under ember), night ground, one WebGL current behind the home page, Geologica and Onest. Admin keeps its older `.legacy` look.
- Redesign preference (2026-12-04, replaces the 2026-12-01 "conventional fintech, no themed metaphors" preference): nothing generic, an Awwwards-level "Impressive" bar, lots of animation and scroll effects. Updated 2026-12-04: the public site is a calculator-led home plus two companion pages, Guide (first-timers) and Track (find an order by reference); every page ends in one clear next step. Few pages of quality over many generic ones still holds: no blog, About or Contact until there is real content for them. Still must not feel like crypto trading, a stiff bank or Bali-tourist ornament, and motion must not get in the way of reading the price.

## Evidence on Hand

- Site copy: `src/i18n/dictionaries/{en,ru,zh,ja}.ts` (all but English need native review).
- Illustrative location fees and times, labelled as such on the site.
- None exist, do not invent: testimonials, customer counts, volumes, press, licences, company registration, contact details, verified live rates.

## Product Principles

1. Show the full price before asking for commitment.
2. Never show a stale or guessed number as live.
3. Make irreversible mistakes (wrong network, wrong address) hard to make. The guide teaches both before the order form asks for anything.
4. First-timers first; keep the path short for repeat users.
5. Claim only what is true today.

## Accessibility & Inclusion

No product-specific standard established yet.
