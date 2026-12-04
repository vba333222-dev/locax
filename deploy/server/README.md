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

## Moving to the real domain

Point the domain's A record at the server, set `NEXT_PUBLIC_SITE_URL=https://<domain>` in `web.env`, deploy, run `enable-site.sh <domain> <ip>`, and remove the `X-Robots-Tag` line from `nginx/locax.conf` when the site may be indexed.

Real-money ordering stays off (`ORDERS_ENABLED=false`, and the switch in Admin) until `docs/GO_LIVE_CHECKLIST.md` is complete.
