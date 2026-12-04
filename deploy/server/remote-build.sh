#!/usr/bin/env bash
# Runs ON THE SERVER as root (called by deploy.sh). Builds as the unprivileged locax user.
set -euo pipefail
APP=/opt/locax/app
cd "$APP"
chown -R locax:locax "$APP"
as_locax() { sudo -u locax -H bash -c "export PATH=/opt/node/bin:\$PATH; cd $APP; $1"; }
with_env() { echo "set -a; . /etc/locax/web.env; set +a; $1"; }

echo "== install (dev dependencies are needed to build and to run migrations)"
as_locax "NODE_ENV=development npm ci --no-audit --no-fund --loglevel=error"

echo "== build worker and web (RATE_MODE and the site URL are baked in at build time)"
as_locax "npm run --silent worker:build"
as_locax "$(with_env 'npm run build')"

echo "== database"
as_locax "$(with_env 'npm run --silent db:migrate')"
# the seed resets pricing and the ordering switch, so it runs exactly once in the life of the database
if [ ! -f /etc/locax/.seeded ]; then
  as_locax "$(with_env 'npm run --silent db:seed')"
  touch /etc/locax/.seeded
fi

echo "== restart"
systemctl enable --now locax-worker locax-web locax-maintenance.timer locax-backup.timer >/dev/null
systemctl restart locax-worker locax-web
echo "${REV:-unknown} $(date -Is)" > /opt/locax/REVISION

for i in $(seq 1 30); do
  if code=$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/api/health) && [ "$code" != "000" ]; then
    echo "== health: HTTP $code (200 = db and rate ok; 503 = up, but db or live rate not ready yet)"
    exit 0
  fi
  sleep 1
done
echo "web did not answer on 127.0.0.1:3000; see: journalctl -u locax-web -n 50" >&2
exit 1
