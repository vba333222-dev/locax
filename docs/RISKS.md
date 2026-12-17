# Technical, Operational and Legal Risks

## Technical

| Risk | Impact | Mitigation |
|---|---|---|
| Exchange docs incomplete (Indodax USDT order-book payload, Tokocrypto exact stream name) | Adapter misparses | Probe script records real samples; adapters validate payload with Zod; fail closed |
| Exchange WS drops or rebalances (documented for Indodax) | Stale price | Backoff reconnect, offset recovery, REST fallback, 30 s stale cutoff, no live badge when stale |
| Tokocrypto 429/418 IP ban | Loss of source for up to 3 days | Prefer WS, honour Retry-After, low REST polling, keep Indodax as primary |
| Indodax REST limit 180/min | Fallback throttled | 5-10 s polling is well under limit |
| One source misprices or is manipulated (thin USDT/IDR book) | Bad quotes | Sanity band vs other source, admin alert, quote spread/fee configurable, price validity short |
| Float arithmetic | Money errors | Decimal everywhere, lint rule banning `Number` in pricing package |
| Long-lived sockets in serverless | Dropped feeds | Dedicated worker process |
| Duplicate/replayed submissions | Double orders | Idempotency keys, unique constraints |
| Sandbox cannot reach exchanges | Cannot prove live integration here | Operator runs probe script; status stays "not verified live" until then |

## Operational and financial

- **Rate risk between quote and settlement.** USDT/IDR can move. Mitigation: short validity window, rate locked in quote, deposit arriving after expiry goes to review/requote, never auto-honoured at the old rate without admin decision.
- **Cash handling and courier risk.** Physical cash delivery has theft, fraud and safety exposure. Courier assignment, delivery status, handover confirmation and amount limits are in the admin design; operational procedures (cash float, insurance) are outside software.
- **Wrong network / wrong token deposits.** Funds can be unrecoverable. UI warnings, per-network address display, UNDER_REVIEW flow.
- **Custody.** The business receives customer crypto into operator-controlled wallets. Key management is intentionally out of scope; software holds public addresses only.

## Legal and compliance (needs a lawyer, not software)

- Crypto-asset activity in Indonesia is supervised by OJK, with Bank Indonesia involved for payment and rupiah matters. Whether this specific service model (receiving USDT, paying out rupiah to foreign tourists, cash delivery) is permitted, and under what licence, **has not been established**. I have not interpreted the OJK regulation referenced in the brief; the operator must get Indonesian legal advice on licensing, AML/CFT, KYC, consumer protection and tax.
- Product copy must not imply licensing or approval. The code enforces the live-orders gate and a legal-readiness acknowledgement.
- Personal data (ID documents, phone numbers, addresses) triggers data-protection obligations. Retention and deletion settings are provided; the policy text is a template pending review.

## Decisions (status after Phase 9)

1. ORM: **Drizzle ORM + node-postgres was used, not Prisma.** Prisma's engine download host is blocked in the build environment, so Prisma could not have been installed or tested there. Schema, SQL migrations (`packages/db/drizzle`) and queries are plain Postgres; tests run on real Postgres semantics (PGlite) and on a real Postgres 16 server. Reversible later, but not cheap.
2. Rounding of IDR payout: round down to whole rupiah, service and network fees round up (implemented and tested).
3. Quote validity: 5 minutes default, admin-editable (60 to 3600 s).
4. Deposit addresses: one address per network, set by the owner in the admin (never seeded, never invented) and shared by all customers. Each order asks for its own amount (the quote plus 0.0001 to 0.0099 USDT, not repeated while unpaid for 30 days), so an exact payment names its order. Incoming transfers are read from the chain, but an operator still confirms each one: an exchange may round the amount or take its fee from it, and then the amount no longer matches. An unpaid order can be matched for 30 days; a later payment must be looked up by its transaction hash and is not listed.
5. Networks: TRC-20 and BEP-20 are seeded **disabled** and without addresses. ERC-20 and Polygon are not seeded.
6. KYC thresholds: **not implemented.** Orders move through UNDER_REVIEW where an operator can hold or reject, but there is no automated limit, no document collection and no sanctions screening. This needs your compliance advisor before real money.
7. Customer notifications: the order page (polling every 5 s), and English-only emails for order received, USDT received and payout completed when we have an email address. Nothing is sent on WhatsApp. Owner and customer emails share the daily Resend quota (100 on the free plan) with sign-in codes.
   Order spam: the form has a hidden trap field, 5 orders a minute and 20 an hour per address, and 10 unpaid orders a day per contact (`ORDERS_MAX_UNPAID_PER_CONTACT`). This stops simple scripts, not a determined attacker with many addresses; add Cloudflare Turnstile if that happens.
8. Real money: **disabled by two independent switches** (server env `ORDERS_ENABLED` and the admin setting), both default OFF. See GO_LIVE_CHECKLIST.md.

## Residual technical risks (known, not fixed)

- Exchange adapters are **not verified live** (sandbox cannot reach the exchanges). Run `npm run probe` from a networked machine before trusting them.
- Payout is manual: nothing sends money. An operator pays out by hand and marks the order.
- Rate limiting is in-memory per process and keyed by `x-forwarded-for`. With more than one web instance the limits are per instance. The reverse proxy must overwrite that header (see `deploy/nginx.example.conf`).
- CSP allows `'unsafe-inline'` for scripts and styles so pages can stay static.
- EVM deposit addresses are format-checked only (no EIP-55 checksum). TRON addresses are checksum-verified.
- Payout details are encrypted with one app-level key (`DATA_ENCRYPTION_KEY`). Losing the key loses those details; there is no key rotation tool yet.
- Admin password reset and TOTP re-enrolment are CLI/DB operations; there is no self-service flow.
- No automated chain-reorg, partial-deposit or multi-deposit handling beyond flagging an amount mismatch for review.
- Docker images and the compose file were written but **could not be built or run** in the build environment (no Docker daemon).
- Russian, Chinese and Japanese copy needs native review; legal pages are templates pending counsel.
