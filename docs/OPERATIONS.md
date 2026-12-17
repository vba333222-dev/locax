# Operations runbook

Nothing here has been deployed. This is how to run LocaX once you decide to. Read GO_LIVE_CHECKLIST.md first.

## Topology
- **Postgres 16** (private network only).
- **market-worker** (private; outbound to Indodax and Tokocrypto; listens on 127.0.0.1:4100).
- **web** (Next.js, port 3000) behind an **nginx** reverse proxy that terminates TLS. See `deploy/`.
- **maintenance job** every minute (`npm run maintenance -w packages/db`): expires overdue quotes, purges old admin sessions, and sends email through Resend (needs `RESEND_API_KEY`; a failed send is retried every minute). To the owner (sales@loca.exchange): each new order, each incoming USDT transfer of 1 USDT or more that a LocaX order can explain, and each balance withdrawal request. To whoever looks after the system (`OPS_EMAIL`): each admin sign-in and lockout, with the IP address and device; a blind copy of every owner email; the full record of an order each time staff change it, next to the transfer read from the chain; and every other staff change (settings, deposit addresses, balances, withdrawals, cash book, admins). These copies sit outside the admin's reach, so a later change to the books can be compared with them. They prove what was entered, not that money was paid: compare payouts with the bank statement. To the customer, if their contact is an email address or they were signed in: order received, USDT received (when an admin records the deposit), payout completed. An address Resend refuses is skipped and logged. Quotes also expire lazily when read, so a late job is not a correctness problem.

## Environment
Copy the examples and fill them, outside git, `chmod 600`:
- `apps/web/.env.example`: `RATE_MODE`, `MARKET_WORKER_URL`, `MARKET_WORKER_TOKEN`, `DATABASE_URL`, `DATA_ENCRYPTION_KEY`, `ORDERS_ENABLED`, `ADMIN_REQUIRE_TOTP`, site and contact settings.
- `apps/market-worker/.env.example`: exchange settings, `INDODAX_WS_TOKEN` (public token from the Indodax docs), optional `DATABASE_URL` so admin rate settings apply.

Generate the data key once: `openssl rand -base64 32`. **Back it up separately from database backups.** Without it, payout details and TOTP secrets cannot be decrypted.

`RATE_MODE` is read when pages are built and again at runtime: use the same value for both (the Dockerfile takes it as a build arg). Mismatch fails safe (the calculator shows "unavailable").

## First start (clean Postgres)
```
npm ci
npm run db:migrate          # DATABASE_URL set
npm run db:seed             # networks DISABLED, no addresses, orders OFF
ADMIN_PASSWORD='<12+ chars>' DATA_ENCRYPTION_KEY=... DATABASE_URL=... \
  npm run admin -w packages/db -- create you@example.com owner --totp   # scan the otpauth URI once
npm run worker:build && node apps/market-worker/dist/main.mjs
npm run build && npm start -w apps/web
```
Then in `/admin`: Networks (set the real deposit address, verify it in your own wallet, send a small test deposit), Settings (pricing, quote validity), Locations.

Dry-run result (this repo, Postgres 16): fresh migrate + seed + admin create + maintenance ran clean; migrating a second time was a no-op; `pg_dump -Fc` and `pg_restore` into an empty database reproduced identical row counts for all tables.

## Before trusting prices
From a machine with normal internet: `INDODAX_WS_TOKEN=... npm run probe`. All checks must PASS and the `probe-output/` samples must match what the parsers expect. Until then the exchange adapters are "implemented, not verified live".

## Daily operation
- **Dashboard** shows ordering state, items needing attention, and the market worker's per-source state. If the rate shows UNAVAILABLE, customers cannot get quotes (by design).
- **A deposit arrives**: verify on the explorer (network, address, amount, confirmations), then Orders > order > Record deposit with the tx hash and received amount. Late deposits become REQUOTE_REQUIRED: contact the customer, issue a new quote, then continue.
- **Payout** is manual. Reveal payout details (audited), pay, then Mark COMPLETED.
- **Reject**: Mark REJECTED, return the USDT by hand, then Mark REFUNDED.

## Incidents
| Symptom | Action |
|---|---|
| Both exchanges down or stale | Nothing to do; quotes pause. Check worker logs. Do not hard-code a rate. |
| One exchange wrong or erratic | Admin > Settings > Rate source: set mode Manual on the good source, or "Pause quotes" on disagreement. |
| Suspected abuse or bug in ordering | Admin > Settings > Ordering switch OFF (takes effect immediately). Or set `ORDERS_ENABLED=false` and restart web. |
| Admin account compromised | `npm run admin -- disable <email>` (kills its sessions), review `/admin/audit`, rotate `DATA_ENCRYPTION_KEY` plan, rotate other credentials. |
| Locked-out admin | Wait 15 minutes, or ask another owner. |
| DB restore | `pg_restore -d <empty db> dump`, run `npm run db:migrate` (no-op if current), restart web and worker. |

## Backups
Nightly `pg_dump -Fc` to encrypted off-host storage, retention per your policy, and a **quarterly restore test**. Keep `DATA_ENCRYPTION_KEY` in a separate secret store.

## Monitoring
UptimeRobot (the account of whoever looks after the system, free plan, every 5 minutes, alerts by email) watches two addresses from outside the server:

- `https://loca.exchange/api/health?all`: 503 when the database, market rate, maintenance job (emails included) or deposit watch is not working. Open it in a browser to see which part.
- `https://loca.exchange/en`: the site itself.

Without `?all`, `/api/health` answers 503 only when the database is down (the deploy check uses this). Both show `jobs.maintenance` and `jobs.deposits`: `late` means no full run, or no successful chain read, for 10 minutes. Also watch by hand: orders stuck in DEPOSIT_RECEIVED/UNDER_REVIEW, disk and DB size.
