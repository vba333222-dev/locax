# LocaX Implementation Roadmap

Each phase ends with a report: implemented, files, tests run, results, open issues, next phase.
No phase is marked done on untested claims; anything that needs live network access is labelled "implemented, not verified live".

| Phase | Scope | Exit criteria |
|---|---|---|
| 1 Discovery and architecture | Repo inspection, API verification, docs | Docs reviewed by owner (done in this step, awaiting approval) |
| 2 Brand and design system | Logo (SVG, light/dark, icon, wordmark), favicon, tokens, fonts, base components, responsive nav, core illustration set | Component gallery page renders; contrast tests pass |
| 3 Public website | Home, exchange page with calculator (using a clearly labelled demo rate until Phase 4), How It Works, Locations, FAQ, Contact, legal templates, SEO, sitemap, robots | Playwright mobile and desktop smoke tests; Lighthouse sanity |
| 4 Market data | `packages/pricing`, adapters, aggregator, REST fallback, stale detection, SSE, `probe-exchanges` script | Pricing unit tests (incl. spec example); adapter tests on recorded fixtures; **live verification by operator** |
| 5 Backend and DB | Prisma schema, migrations, seed, auth + RBAC + 2FA, settings services | Migration applies on clean Postgres 16; auth/RBAC tests |
| 6 Customer flow | Quote, order create, payout details, instructions, tracking, demo-mode gate | Duplicate-submit and duplicate-hash tests; tracking token tests |
| 7 Admin dashboard | Overview, orders, deposit verification, payout approval, pricing, market monitor, couriers, customers, audit log | Role-restricted e2e tests |
| 8 Testing and hardening | Security pass, load of SSE, failure injection (source down, all down, stale), a11y | Test report; findings fixed or documented |
| 9 Production prep | Env config, Nginx sample, systemd/Docker, backup/restore doc, runbook, production build | Deployment doc dry-run on clean Postgres. **No deployment without explicit approval.** |

Dependencies: Phase 4 pricing package is used by Phase 3 calculator, so the pure `packages/pricing` module is built early in Phase 3 (small, test-first) to avoid duplicating fee logic in the UI.

Open decisions for the owner (defaults chosen, change anytime): see RISKS.md section "Decisions needed".

## Status

| Phase | Status |
|---|---|
| 1 to 3 | Done and tested |
| 4 Market data | Done and tested against mock exchanges. **Live verification pending (operator runs `npm run probe`).** |
| 5 Backend and DB | Done: Drizzle schema + 3 migrations, settings, order state machine, quote lock, encryption, admin auth + RBAC + TOTP. Tested on PGlite and real Postgres 16. |
| 6 Customer flow | Done: order form, locked quote, deposit instructions, countdown, status tracking, cancel. Ordering is closed by default. |
| 7 Admin dashboard | Done: dashboard, orders, deposit recording, requote, status transitions, audited payout reveal, pricing, rate source, networks, locations, ordering switch, audit log. |
| 8 Hardening | Done for what can be tested here: headers/CSP, CSRF origin checks, rate limits, lockout, replay-proof TOTP, audit, 0 known vulnerabilities, no secrets in client bundles. Not done: external pentest, load test beyond SSE, full a11y audit. |
| 9 Production prep | Config, Dockerfiles, compose, nginx, systemd, backup/restore dry-run, runbook written. **Nothing deployed.** |
