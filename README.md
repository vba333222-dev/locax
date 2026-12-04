# LocaX

USDT to IDR exchange website for visitors to Bali. **Real-money ordering is disabled by default.** Read `docs/GO_LIVE_CHECKLIST.md` before enabling anything.

```
apps/web            Next.js site, order flow, admin dashboard
apps/market-worker  Live exchange prices (Indodax, Tokocrypto) -> rate API
packages/pricing    Decimal-only quote engine
packages/market-data  Exchange adapters + aggregator
packages/db         Drizzle schema, migrations, orders, admin auth
deploy/             Example Dockerfiles, compose, nginx, systemd (not deployed)
docs/               Architecture, roadmap, risks, security, operations, go-live checklist
```

## Commands
| | |
|---|---|
| `npm test` | all unit/integration suites (pricing, market-data, db on PGlite, worker, web) |
| `npm run typecheck` | all packages |
| `npm run e2e` | public site, demo mode (needs `npm run build` first) |
| `npm run e2e:live` | full stack: mock exchanges, worker, Postgres, web, admin (needs Postgres, see `playwright.live.config.ts`) |
| `npm run probe` | operator check against the real exchanges (needs normal internet) |
| `npm run db:migrate` / `db:seed` | database setup (`DATABASE_URL`) |

Real-Postgres race test: `TEST_DATABASE_URL=postgres://... npm run test -w packages/db` against a migrated and seeded database.
