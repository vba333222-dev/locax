# Security notes

## Controls implemented and tested
| Area | Control | Evidence |
|---|---|---|
| Secrets | No exchange credentials exist (public data only). Server secrets never reach the browser. | Built client bundles scanned for key/token/DB strings: clean |
| Transport/headers | CSP (no eval, no third-party origins, no framing), nosniff, frame deny, referrer policy, permissions policy, COOP, HSTS | e2e: pages load with no console/CSP errors; header check |
| CSRF | Order and cancel routes require same-origin `Origin`; admin uses Next server actions (built-in origin check) and SameSite=Strict cookies | e2e: cross-site POST refused |
| Input | Zod schemas on every API body; body size cap (8 KB); strict objects; references validated by regex before any query | e2e: malformed, oversized, bad-reference cases |
| SQL | Drizzle parameterised queries only; CHECK constraints and a unique index on deposit hashes | db tests; real-Postgres race test |
| Money | Decimal only; numeric columns as strings; quote locked and immutable except by audited requote | pricing + db tests |
| Ordering gate | Two independent switches, default OFF; corrupt setting reads as closed | db + e2e tests |
| Admin auth | scrypt, hashed session tokens, 8 h expiry, lockout after 5 failures, IP login limiter, generic errors, TOTP (RFC 6238 vectors verified), replay protection, mandatory for staff | admin tests + e2e |
| Authorisation | viewer/operator/owner enforced server-side on every page and action | e2e: viewer and operator denied |
| Privacy | Payout details AES-256-GCM at rest; public API has no contact/payout data; reveal is audited | db + e2e tests |
| Audit | Logins, lockouts, settings, network/location edits, payout reveals, status changes | e2e: audit log content |
| Dependencies | `npm audit --omit=dev`: 0 vulnerabilities (zod upgraded to 4.x for an advisory) | audit run |
| Availability | Quotes pause when prices are stale or absent; SSE client cap; per-IP rate limits | e2e + unit tests |

## Not done (be honest with yourself before launch)
- No external penetration test, no load test beyond the SSE cap, no full accessibility audit.
- No KYC/AML, sanctions screening, transaction monitoring or Travel Rule handling.
- No blockchain monitoring: deposits are confirmed by a human.
- No WAF, no bot protection (CAPTCHA) on order creation, no email verification of customers.
- No encryption key rotation tooling; no secret manager integration; single DB role.
- Session cookies are per-device bearer tokens with no concurrent-session limit.
- CSP uses `'unsafe-inline'` (scripts/styles) to keep pages static.
- Rate limiter is per process.

## Reporting
Treat any report of fund loss or data exposure as an incident: turn ordering OFF first, preserve logs, then investigate.
