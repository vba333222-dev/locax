# Deploying LocaX to a single Ubuntu server

For the shared aaPanel server (`ssh locax`, 147.79.18.155). Everything LocaX owns lives in its own places, so the other sites on the box are untouched:

| What | Where |
|---|---|
| App source and builds | `/opt/locax/app` (user `locax`) |
| Node.js 22 | `/opt/node` (official tarball, not on the system PATH) |
| Secrets | `/etc/locax/web.env`, `/etc/locax/worker.env`, `/etc/locax/db.password` (root:locax, 640) |
| Database | PostgreSQL 16, `127.0.0.1:5432`, role and database `locax` |
| Services | `locax-web` (127.0.0.1:3000), `locax-worker` (127.0.0.1:4100), `locax-maintenance.timer` (every minute), `locax-backup.timer` (03:15, 14 days in `/var/backups/locax`) |
| Proxy | `/www/server/panel/vhost/nginx/locax.conf` (aaPanel's nginx includes it) |

## First time

```sh
rsync -a deploy/server/ locax:/root/locax-deploy/             # only the setup scripts
ssh locax 'bash /root/locax-deploy/bootstrap.sh 147.79.18.155.sslip.io'
ssh locax 'nano /etc/locax/worker.env'                         # set INDODAX_WS_TOKEN (static token from the Indodax market-data docs)
bash deploy/server/deploy.sh                                  # build, migrate, seed once, start
ssh locax 'bash /opt/locax/app/deploy/server/enable-site.sh 147.79.18.155.sslip.io <your-ip>'
```

Then create the first owner (interactive: it prints a TOTP enrolment URI to scan, so run it yourself):

```sh
ssh -t locax 'cd /opt/locax/app && sudo -u locax bash -c "set -a; . /etc/locax/web.env; set +a; export PATH=/opt/node/bin:\$PATH; read -rsp \"Admin password (12+ chars): \" ADMIN_PASSWORD; echo; export ADMIN_PASSWORD; npm run admin -w packages/db -- create you@example.com owner --totp"'
```

## Every release

```sh
bash deploy/server/deploy.sh
```

Commit first (the script refuses uncommitted work). The revision running on the server is in `/opt/locax/REVISION`.

## Checks

```sh
ssh locax 'curl -s 127.0.0.1:3000/api/health; systemctl --no-pager status locax-web locax-worker | head -20'
ssh locax 'journalctl -u locax-worker -n 50 --no-pager'
```

## The domain

Live on `loca.exchange`; `www.loca.exchange` and the old `147.79.18.155.sslip.io` redirect to it (one certificate covers all three):

```sh
ssh locax 'sed -i "s|^NEXT_PUBLIC_SITE_URL=.*|NEXT_PUBLIC_SITE_URL=https://loca.exchange|" /etc/locax/web.env'
bash deploy/server/deploy.sh
ssh locax 'ALIASES="www.loca.exchange 147.79.18.155.sslip.io" bash /opt/locax/app/deploy/server/enable-site.sh loca.exchange'
```

The admin is served only at `https://control.loca.exchange` (its own certificate; `loca.exchange/admin` answers 404). Set `ADMIN_HOST` to use another name. It is reachable from any network, because staff travel and switch between Wi-Fi and mobile data: the guards are the password, a mandatory authenticator code, a 15-minute lock after 5 wrong tries, 10 tries per 15 minutes per address, and 8-hour sessions. To limit it to fixed addresses instead, add them to the end of the last line.

Real-money ordering stays off (`ORDERS_ENABLED=false`, and the switch in Admin) until `docs/GO_LIVE_CHECKLIST.md` is complete.

## Finance reports and finance staff

- Admin > Finance > Create report freezes the period's figures into `finance_reports` (number `LXF-YYYY-MM-NNNN`, SHA-256 fingerprint). Excel and PDF downloads are rendered from that record only.
- Admin > Finance > Verify compares an uploaded .xlsx with the archived record. nginx must allow the upload: the admin host's vhost has `location = /admin/finance/verify/upload` with `client_max_body_size 6m` (apply with `enable-site.sh`; everything else keeps 16k).
- A finance staff account (Finance, reports, cash book; no order processing, payouts or settings), with an authenticator:
  `cd /opt/locax/app && set -a && . /etc/locax/web.env && set +a && ADMIN_PASSWORD='<12+ characters>' npm run admin -w packages/db -- create <email> finance --totp`

## Customer accounts (Clerk + Resend)

Accounts stay **off** until all of the keys below are in `/etc/locax/web.env`. While they are off, the site runs as before: no sign-in, and ATM pays the full amount without a split. They are read **at build time**, so deploy again after adding them.

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
CLERK_SECRET_KEY=sk_live_...
CLERK_WEBHOOK_SIGNING_SECRET=whsec_...
RESEND_API_KEY=re_...
EMAIL_FROM="LocaX <login@loca.exchange>"   # quoted: the build reads this file with bash
OPS_EMAIL=...                              # who looks after the system: gets sign-in alerts, a copy of the owner's emails and a record of every staff change (unset = the owner's inbox)
```

### Clerk (production instance, since 2026-12-18)

- Domain `loca.exchange`: five CNAMEs at Hostinger (`clerk`, `accounts`, `clkmail`, `clk._domainkey`, `clk2._domainkey`). The site's CSP allows `clerk.loca.exchange`.
- Sign-in by **email code**, sent by Clerk. To send the codes through Resend in our own design instead: add a webhook to `https://loca.exchange/api/webhooks/clerk` (events `email.created`, `user.updated`), put its signing secret in `CLERK_WEBHOOK_SIGNING_SECRET`, and only then switch **Delivered by Clerk** off on the Verification code templates. Until the webhook exists, a customer who changes their email keeps the old one in Admin.
- **Google and Apple** need our own credentials in production (redirect `https://clerk.loca.exchange/v1/oauth_callback`). `NEXT_PUBLIC_SIGN_IN_PROVIDERS` in `web.env` lists the buttons to show: empty = none, `google`, or `google,apple`. Set the credentials in Clerk first, then the list, then deploy.
- The inactivity sign-out needs a paid Clerk plan and is off; every session ends after 7 days.
- Back to the development instance: restore `/etc/locax/web.env.dev-clerk` as `web.env` and deploy.

### Resend

1. Add the domain `loca.exchange` and create the DNS records it lists (SPF, DKIM). Wait for "Verified".
2. Create an API key with send access only, and put it in `RESEND_API_KEY`.

### Check

`curl -s https://loca.exchange/api/config | grep -o '"accounts":[a-z]*'` prints `"accounts":true` after the deploy.
