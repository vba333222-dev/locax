# Go-live checklist (real-money gate)

Real-money ordering stays OFF until every item is checked by a human who is accountable for it. The software cannot decide this for you.

## Legal and compliance (outside the codebase)
- [ ] Qualified Indonesian counsel confirmed the activity, the structure and any licence/registration it needs. The site claims no licence, no regulator approval and nothing "official".
- [ ] Terms, Privacy and Risk disclosure reviewed by counsel and replaced from the template text. Company name, address and registration published on About and Contact.
- [ ] KYC/AML policy, limits, record retention and sanctions screening defined and operable (the software only holds orders in review).
- [ ] Tax treatment confirmed.

## Operations
- [ ] Real deposit addresses created in wallets you control, verified, and tested with a small deposit on each network. Keys stored per your custody policy.
- [ ] Payout float, courier process and bank/e-wallet payout procedure tested with small amounts.
- [ ] Two people trained on: record deposit, requote, reject/refund, ordering OFF.
- [ ] Support contact published (`NEXT_PUBLIC_CONTACT_*`).
- [ ] Backups running and a restore tested; `DATA_ENCRYPTION_KEY` backed up separately.
- [ ] Monitoring and alerts live (`/api/health`, worker rate status, stuck orders, maintenance job).

## Technical
- [ ] `npm run probe` passes against the live exchanges from the production network; fixtures reviewed.
- [ ] Observed several hours of live rates in Admin > Dashboard without unexplained UNAVAILABLE or discrepancy flags.
- [ ] `RATE_MODE=live` build; `npm run test`, `npm run typecheck`, `npm run e2e`, `npm run e2e:live` green on the release commit.
- [ ] All staff have TOTP. (No IP allowlist: the owner chose access from any network on 2026-12-18.)
- [ ] `ADMIN_REQUIRE_TOTP` is not `false`; `ADMIN_COOKIE_INSECURE` is unset; TLS valid.
- [ ] Russian, Chinese and Japanese copy reviewed by native speakers.
- [ ] Owner decisions in RISKS.md confirmed (quote validity, networks, limits, fee).

## Opening
1. Start with low limits (Admin > Settings > Pricing max USDT) and one network.
2. Set `ORDERS_ENABLED=true` and restart web, then turn the Ordering switch ON (typed confirmation).
3. Watch the first orders end to end yourself. Keep the OFF switch within reach.
