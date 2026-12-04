# LocaX Architecture

Status: Phase 1 draft. Assumptions are marked **[A]** and are all configurable.

## 1. Goals and hard constraints

- USDT -> IDR conversion for tourists in Bali. English default, plus Russian, Chinese and Japanese, mobile first.
- All money math uses decimals, never floats. Quotes are immutable once confirmed.
- The frontend never talks to exchanges. All market data goes through our backend.
- Real-money operation is **off by default** (`FEATURE_LIVE_ORDERS=false`). Orders can be created in "sandbox/demo" mode only until the operator records legal sign-off in admin settings.
- No private keys, seed phrases or exchange trading keys anywhere in the system. Deposit addresses are loaded from operator-supplied public addresses.
- No claims of licensing, OJK approval or guaranteed delivery anywhere in copy.

## 2. Stack

| Layer | Choice | Why |
|---|---|---|
| Web + API | Next.js (App Router) + TypeScript + Tailwind | One codebase for public site, API routes, admin UI |
| Market data worker | Separate Node process (`apps/market-worker`) | Long-lived WebSocket connections do not belong in serverless/route handlers; restart independently |
| DB | PostgreSQL 16 | Present in this environment, strong decimal and constraint support |
| ORM | Prisma **[A]** | Mature migrations; `Decimal` maps to `NUMERIC` |
| Decimals | `decimal.js` | Arbitrary precision in app layer |
| Validation | Zod | Shared client/server schemas |
| Auth (admin) | Argon2id password hash, server-side sessions in DB, TOTP 2FA, HttpOnly SameSite=Strict cookies | Admin is high value target |
| Charts / icons / motion | Recharts, Lucide, CSS + Framer Motion (sparingly) | As specified |
| Tests | Vitest (unit/integration), Playwright (e2e, mobile viewports) | As specified |
| Deploy | Node behind Nginx, HTTPS only, systemd or Docker Compose | Nginx-compatible, SSE needs `proxy_buffering off` |

Monorepo (npm workspaces):

```
locax/
  apps/
    web/            Next.js: public site, /admin, /api
    market-worker/  Exchange adapters, aggregator, publishes to Postgres + Redis-less pub/sub (LISTEN/NOTIFY)
  packages/
    pricing/        Pure pricing engine (no I/O), fully unit tested
    shared/         Zod schemas, types, constants, i18n keys
    db/             Prisma schema, migrations, seed
  docs/
  scripts/          probe-exchanges, seed, backup
```

**[A]** No Redis in v1. The worker writes the latest normalized tick to a small `exchange_rates` table and
emits `NOTIFY rate_update`; the web app caches in memory and fans out via SSE. This keeps the ops footprint to Postgres only. Redis can be added later behind the same interface.

## 3. Market data pipeline

```
Indodax WS  ──> IndodaxAdapter ──┐
(REST fallback)                  ├─> Aggregator ─> Normalizer ─> rate store (DB + memory)
Tokocrypto WS ─> TokocryptoAdapter┘                                   │
(REST fallback)                                                       v
                                                        Pricing engine (packages/pricing)
                                                                      │
                                                    GET /api/rate   GET /api/rate/stream (SSE)
                                                                      │
                                                                  Frontend
```

Adapter interface (`MarketDataAdapter`): `start()`, `stop()`, `status()`, event `tick(NormalizedTick)`.
`NormalizedTick = { source, pair:"USDT/IDR", bid, ask, last, mid, ts, transport:"ws"|"rest" }` with prices as decimal strings.

Each adapter implements: connection management, subscription, parsing, heartbeat (own ping timer for Indodax), reconnect with
exponential backoff + jitter, 429/418 handling (Tokocrypto), error logging, last-success timestamp, stale detection, and REST fallback polling (default 5-10 s) when the socket is down.

Aggregator rules:
- Priority list is configurable (default Indodax, then Tokocrypto). Modes: primary/secondary with automatic fallback, or manual override to one source.
- A tick is **valid** only if fresh (default age <= 30 s), bid > 0, ask >= bid, and within a sanity band of the other source when available (default 2 percent, configurable). Failing sanity band does not average: it flags the discrepancy and uses the priority source, and alerts admins.
- No averaging of sources.
- Price basis is configurable: best bid (default for customers selling USDT), best ask, last, mid.
- If no valid source: `/api/rate` returns `status:"unavailable"`, quotes are refused, UI shows a clear message. No cached stale value is ever presented as live.

## 4. Pricing engine (`packages/pricing`)

Pure functions over `Decimal`. Inputs: usdtAmount, rate, config snapshot, network, payout method, delivery zone.

```
gross      = U * R
service    = mode == DEDUCT_PERCENT ? gross * S
           : mode == FIXED          ? fixedFeeIdr
           : mode == ADD_PERCENT    ? gross * S   (charged separately, payout not reduced)
networkIdr = denom == USDT ? feeUsdt * R : feeIdr
payout     = DEDUCT_PERCENT/FIXED ? gross - service - networkIdr
           : ADD_PERCENT          ? gross - networkIdr         (service shown as extra charge)
courier    = from delivery zone/fee table, shown separately, never folded into payout
```

Default mode: DEDUCT_PERCENT with S = 2 percent, matching the spec. The spec's illustrative example (1000 USDT, Rp16,500, fee Rp33,000 -> payout Rp16,137,000) becomes a unit test.
Rounding: IDR rounded down to whole rupiah at payout only, rule stored in config **[A]**. Enforces min/max amount and min payout.

Quotes: `POST /api/quotes` freezes rate, config snapshot and breakdown into a `quotes` record (**[A]** extra table beyond the suggested list) with `expires_at` (price validity, default 5 min **[A]**). Order creation consumes a quote exactly once (unique constraint). A confirmed quote is never silently changed; on expiry the user must request a new one.

## 5. Data model (PostgreSQL)

All money columns `NUMERIC(38,18)` for crypto, `NUMERIC(20,2)` for IDR, timestamps `timestamptz` in UTC, UUID primary keys, human reference (`LX-XXXXXX`) unique.

Entities from the spec: users, roles, permissions, customers, orders, order_status_history, exchange_rates, exchange_rate_sources, pricing_settings, network_fees, supported_networks, deposit_addresses, blockchain_transactions, payout_methods, payouts, couriers, courier_assignments, delivery_zones, delivery_fees, audit_logs, system_settings, notifications.

Additions **[A]**: `quotes`, `sessions`, `customer_kyc`, `risk_flags`, `idempotency_keys`, `tracking_tokens` (hash only).

Key constraints:
- `blockchain_transactions (network, tx_hash)` UNIQUE, so one hash can link to only one order.
- `orders.quote_id` UNIQUE, so one quote yields one order.
- `deposit_addresses` bound to one open order at a time per (network, address) unless the operator uses a shared address with memo/amount matching **[A: unique address per order is preferred but requires wallet tooling that is out of scope]**.
- Status changes only through a service function that writes `order_status_history` and `audit_logs` in the same DB transaction.
- `audit_logs` is append-only (no UPDATE/DELETE grant for the app role).
- Tracking tokens stored hashed; lookup requires reference plus token, with rate limiting.

## 6. Order state machine

`CREATED -> AWAITING_DEPOSIT -> DEPOSIT_DETECTED -> CONFIRMING -> PAYMENT_VERIFIED -> PROCESSING_PAYOUT -> [COURIER_ASSIGNED -> OUT_FOR_DELIVERY ->] COMPLETED`
Side states: `UNDER_REVIEW`, `CANCELLED`, `REFUNDED` (plus `EXPIRED` internally, shown to customers as Cancelled).
Transitions are table-driven and permission-checked. Payout approval requires a role with `payout:approve` and is separate from deposit verification (two distinct audited actions; optional four-eyes toggle).

## 7. Deposit verification (v1)

- **Manual verification via admin** is the only path that can move an order to PAYMENT_VERIFIED. A customer-submitted hash only moves an order to DEPOSIT_DETECTED (pending review).
- The verification checklist in the admin UI records: hash, network, destination address match, token contract match, received amount vs expected, confirmations, tx status. A `ChainVerifier` interface exists with a manual implementation; automated verifiers (Tron/TRON-USDT, Ethereum/BSC/Polygon ERC-20 via explorer or node RPC) are a later, opt-in phase.
- No auto payout. Ever, in v1.
- Underpaid/overpaid/wrong-network deposits route to UNDER_REVIEW.

## 8. Security

Argon2id; DB-backed sessions with rotation and idle/absolute timeouts; TOTP for all admin users; RBAC via roles/permissions with deny-by-default middleware; CSRF (double-submit/Origin check) on cookie-authenticated mutations; per-IP and per-account rate limits (login, quote, order, tracking lookup); Zod validation on every route; output encoding and no raw HTML; idempotency keys on order creation; unique constraints for replay/duplicate protection; strict security headers (CSP, HSTS, frame-ancestors none, referrer-policy, permissions-policy); secrets only from env, validated at boot with Zod; PII minimization and redaction in logs; admin app on a separate path/host with optional IP allowlist; dependency audit in CI.

## 9. Compliance controls (software support, not legal advice)

- `FEATURE_LIVE_ORDERS` gate plus admin "legal readiness" checklist that must be acknowledged by an owner role before the gate can be turned on. Until then the site shows a clear "demo / not accepting orders" state.
- Configurable KYC levels by amount threshold, customer verification status, per-customer and per-day limits, risk flags with reasons, mandatory review for flagged orders, retention-period settings.
- Copy rules: no "licensed", "OJK approved", "official", "instant". USDT presented only as an asset being converted, never as payment for goods and services. Legal pages are templates marked "pending legal review", with no invented company or license numbers.

## 10. Design system (implemented in Phase 2)

Brand ratio **60 / 30 / 10** (set by the owner): Almond Cream `#EFE5D2` (backgrounds, cards as lighter tints), Cypress Lacquer `#1D3A34` (text, nav, footer, calculator panel, secondary buttons), Blood Orange `#FF4A12` (primary CTA fill and small accents). This replaces the navy/blue/turquoise palette suggested in the original brief.

Contrast rules (enforced by `apps/web/src/lib/tokens.test.ts`):
- Orange is a fill, never small text (2.69:1 on almond). Primary button = orange fill, cypress label, bold, >= 18.66px (3.66:1, WCAG large-text rule). White on orange fails (3.37:1) and is banned.
- Orange-coloured text on almond uses `orange-700` `#B82D00` (4.92:1).
- Status colours (success `#1F6B4A`, warning `#8F5A00`, error `#B3261E`) are tuned to 4.5:1 on almond and used sparingly.
- Focus ring: cypress on light surfaces, almond on dark surfaces (`data-surface="dark"`).

Type: Fraunces (headlines, key numbers) and Inter (UI), both bundled locally via `@fontsource-variable`. Tokens live in `src/lib/tokens.ts` and `globals.css` (`@theme`); a test fails if they drift. Logo SVGs (full, icon, light/dark, outlined wordmark) are generated by `scripts/build-logo.py`. Review page: `/design`.

## 11. i18n (implemented in Phase 3)

Lightweight, dependency-free: routes live under `/[locale]` (`/en`, `/ru`, `/zh`, `/ja`; old `/id` links redirect to `/en`), `/` redirects to `/en`, unknown locales 404. Copy is in typed dictionaries (`src/i18n/dictionaries/en.ts` is the shape, `ru.ts`, `zh.ts`, `ja.ts` must match or the build fails). Language switch keeps the current page. `next-intl` was dropped from the plan: a few locales and static pages do not justify it. Russian, Chinese and Japanese copy needs native-speaker review before launch. Accept-Language negotiation is not implemented (English is the default per the brief).

## 12. Observability and ops

Structured JSON logs (pino), request IDs, `/api/health` and `/api/health/market` (worker heartbeat, per-source status), admin monitoring page, DB backups via `pg_dump` script + documented restore test, migrations via Prisma Migrate, zero secrets in repo, `.env.example` only.

## 13. Phase 3 decisions and assumptions

- **Pricing package** (`packages/pricing`): gross rounds down, service and network fees round up to whole rupiah, payout is computed from the rounded lines so the display always adds up. Courier fee is shown separately and is not deducted from payout. In ADD_PERCENT mode the customer sends extra USDT (`usdtToSend`). All of this is covered by 27 tests and is config-driven.
- **Demo data**: `apps/web/src/lib/demo-config.ts` holds a placeholder rate (16,500), network fees, limits and Bali area fees. The calculator shows a permanent "Demo rate, not live" badge. It is replaced by live data in Phase 4 and by admin-managed data in Phases 5 and 7. A test asserts no "live rate" badge is shown.
- **Ordering is closed**: "Continue Exchange" leads to the exchange page, which states ordering is not open yet. Real order creation is Phase 6, behind `FEATURE_LIVE_ORDERS`.
- **Contact**: email and WhatsApp come from `NEXT_PUBLIC_CONTACT_EMAIL` and `NEXT_PUBLIC_CONTACT_WHATSAPP`. If unset the page says details will be published before launch. No contact form yet (needs the backend).
- **Legal pages** are templates marked "pending review by qualified legal counsel".
- **Site URL** for sitemap/canonical comes from `NEXT_PUBLIC_SITE_URL` (defaults to localhost).



## 14. Market data (Phase 4)

```
Indodax WS/REST ─┐                                   ┌─ GET /v1/rate          (public snapshot)
                 ├─ adapters ─ Aggregator ─ market-worker ─┼─ GET /v1/rate/stream   (SSE, push on change + every SSE_PUSH_MS)
Tokocrypto WS/REST ┘                                  └─ GET /v1/status        (Bearer token, full diagnostics)
                                                              ▲ 127.0.0.1 only
Browser ── /api/rate, /api/rate/stream (Next route handlers, server-side proxy, rate limited) ──┘
```

Decisions
- **Separate worker process** (`apps/market-worker`), bound to 127.0.0.1. The browser and the web server never hold exchange access; the web app only proxies the public snapshot. Phase 5 can replace the in-process fan-out with DB `LISTEN/NOTIFY` if more than one web instance is needed.
- **No averaging.** One source serves the rate (priority order or manual pin); the other is a fallback and a sanity check. Disagreement beyond the band is flagged (`warn`) or blocks quoting (`block`).
- **Never serve an old price.** A tick older than `RATE_STALE_MS` is ignored. No fresh tick means `unavailable`, `rate: null`.
- **Honest labelling.** `ok` = fresh over the primary WebSocket. `degraded` = backup source or REST polling, shown as "Delayed rate". A quiet-but-connected WebSocket is refreshed over REST and tagged `rest`.
- **Client re-checks age.** `useRate` adds the time since receipt to `ageMs`; a frozen connection cannot keep a "Live" badge.
- **Live mode never falls back to the demo rate.** `RATE_MODE` is read at build/start time (pages are static); default `demo`.
- **Rate limiting** in the API routes is per-process and keyed by `x-forwarded-for`; this is only trustworthy behind our own reverse proxy, and is a courtesy guard, not a security boundary.
- Settings (priority, basis, stale window, band, mode) come from env now and move to the admin-editable DB config in Phase 5/7 (`Aggregator.setConfig` already validates runtime changes).


## 15. Backend, orders and admin (Phases 5 to 9)

```
Browser ─▶ Next.js (web) ─▶ Postgres 16 (orders, settings, admin, audit)
              │   ▲
              │   └─ admin UI (/admin, server actions, session cookie, TOTP)
              └────▶ market-worker (127.0.0.1) ◀── polls `rate_config` from Postgres
```

- **Single source of truth** for pricing, networks, locations, quote validity, ordering switch and rate-source settings is Postgres (`settings`, `networks`, `locations`). The calculator reads `/api/config` in live mode; the demo config is used only in demo mode.
- **Quote lock**: `createOrder` takes a fresh rate (status ok/degraded and age within the stale window), computes the quote with `packages/pricing`, stores every line as numeric columns plus a JSON snapshot, and sets `quote_expires_at`. Nothing recomputes it afterwards. The only way a customer-visible quote changes is `requoteOrder` (operator action, bumps `quote_version`, logged with old and new payout).
- **State machine** (`TRANSITIONS` in `packages/db/src/orders.ts`), row-locked per transition. A deposit after expiry goes to REQUOTE_REQUIRED and cannot reach UNDER_REVIEW without an explicit requote. REJECTED can only go to REFUNDED.
- **Defence in depth** on money: CHECK constraints (positive amounts, valid method), unique index on `deposit_tx_hash` (found by a real-Postgres race test), numeric columns read as strings, no floats.
- **Two switches** for real orders: `ORDERS_ENABLED=true` (env) AND `orders_enabled` (admin setting). A corrupt setting row reads as closed.
- **Privacy**: payout details are AES-256-GCM encrypted at rest; the public order API exposes no contact or payout data; the deposit address is shown only while an order can still receive a deposit.
- **Admin**: roles viewer/operator/owner; sessions are random tokens stored hashed (8 h); scrypt passwords; lockout after 5 failures; TOTP (RFC 6238) required for owner/operator by default, replay-protected; every sensitive action goes to `audit_log`. Admin creation is CLI-only (`npm run admin -w packages/db`).
- **Unchanged rule**: the browser never talks to exchanges; the web app never sees exchange credentials (there are none; only public market data is used).
