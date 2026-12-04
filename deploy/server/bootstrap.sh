#!/usr/bin/env bash
# One-time (idempotent) server setup for LocaX on Ubuntu 24.04, next to an aaPanel-managed nginx.
# Run as root ON THE SERVER:  bash bootstrap.sh <public-host>
# Safe to run again: it never overwrites existing secrets, env files or the database.
# What it does NOT touch: other nginx sites, MariaDB, aaPanel, the firewall's existing rules.
set -euo pipefail

HOST="${1:?usage: bootstrap.sh <public-host, e.g. 147.79.18.155.sslip.io>}"
NODE_MAJOR=22
APP=/opt/locax/app
ETC=/etc/locax

log() { printf '\n== %s\n' "$*"; }

log "packages: PostgreSQL 16 (from Ubuntu), rsync"
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq postgresql-16 rsync curl ca-certificates >/dev/null

log "Postgres listens on localhost only"
PGCONF=/etc/postgresql/16/main/postgresql.conf
grep -q "^listen_addresses = 'localhost'" "$PGCONF" || sed -i "s/^#\?listen_addresses.*/listen_addresses = 'localhost'/" "$PGCONF"
systemctl enable --now postgresql >/dev/null
systemctl restart postgresql

log "Node.js $NODE_MAJOR in /opt/node (official tarball; no system Node is installed or replaced)"
if ! /opt/node/bin/node -v 2>/dev/null | grep -q "^v$NODE_MAJOR\."; then
  VER=$(curl -fsSL "https://nodejs.org/dist/latest-v${NODE_MAJOR}.x/SHASUMS256.txt" | grep -o "node-v[0-9.]*-linux-x64.tar.xz" | head -1)
  curl -fsSL "https://nodejs.org/dist/latest-v${NODE_MAJOR}.x/$VER" -o "/tmp/$VER"
  curl -fsSL "https://nodejs.org/dist/latest-v${NODE_MAJOR}.x/SHASUMS256.txt" | grep " $VER\$" | (cd /tmp && sha256sum -c -)
  rm -rf /opt/node && mkdir -p /opt/node && tar -xJf "/tmp/$VER" -C /opt/node --strip-components=1 && rm "/tmp/$VER"
fi
/opt/node/bin/node -v

log "system user and directories"
id locax >/dev/null 2>&1 || useradd --system --home /opt/locax --shell /usr/sbin/nologin locax
mkdir -p "$APP" "$ETC" /var/backups/locax /www/wwwroot/locax-acme
chown -R locax:locax /opt/locax
chown postgres:postgres /var/backups/locax
chmod 750 /var/backups/locax

log "database role and database (password generated once, kept in $ETC)"
if [ ! -f "$ETC/db.password" ]; then
  umask 077; openssl rand -hex 24 > "$ETC/db.password"
fi
DBPASS=$(cat "$ETC/db.password")
sudo -u postgres psql -qtAc "SELECT 1 FROM pg_roles WHERE rolname='locax'" | grep -q 1 \
  || sudo -u postgres psql -qc "CREATE ROLE locax LOGIN PASSWORD '$DBPASS'"
sudo -u postgres psql -qtAc "SELECT 1 FROM pg_database WHERE datname='locax'" | grep -q 1 \
  || sudo -u postgres createdb -O locax locax
DBURL="postgres://locax:$DBPASS@127.0.0.1:5432/locax"

log "env files (created once; edit them afterwards, never committed)"
if [ ! -f "$ETC/web.env" ]; then
  umask 077
  WORKER_TOKEN=$(openssl rand -hex 24)
  cat > "$ETC/web.env" <<EOF
NODE_ENV=production
PORT=3000
HOSTNAME=127.0.0.1
NEXT_PUBLIC_SITE_URL=https://$HOST
NEXT_PUBLIC_CONTACT_EMAIL=
NEXT_PUBLIC_CONTACT_WHATSAPP=
RATE_MODE=live
MARKET_WORKER_URL=http://127.0.0.1:4100
MARKET_WORKER_TOKEN=$WORKER_TOKEN
DATABASE_URL=$DBURL
# Back this key up separately from database backups: without it payout details and TOTP secrets are unreadable.
DATA_ENCRYPTION_KEY=$(openssl rand -base64 32)
# Real-money ordering: keep false until docs/GO_LIVE_CHECKLIST.md is complete.
ORDERS_ENABLED=false
ADMIN_REQUIRE_TOTP=true
EOF
  cat > "$ETC/worker.env" <<EOF
NODE_ENV=production
HOST=127.0.0.1
PORT=4100
MARKET_WORKER_TOKEN=$WORKER_TOKEN
DATABASE_URL=$DBURL
# Published static token from the official Indodax market-data websocket docs (not a private credential).
INDODAX_WS_TOKEN=
RATE_SOURCE_PRIORITY=indodax,tokocrypto
RATE_SOURCE_MODE=auto
RATE_BASIS=bid
RATE_STALE_MS=30000
RATE_SANITY_BAND_PCT=2
RATE_DISCREPANCY_ACTION=warn
RATE_PRICE_MIN=5000
RATE_PRICE_MAX=50000
REST_POLL_MS=7000
REST_FALLBACK=true
SSE_PUSH_MS=5000
EOF
fi
chown root:locax "$ETC"/*.env "$ETC/db.password"
chmod 640 "$ETC"/*.env
chmod 600 "$ETC/db.password"

log "systemd units"
cp "$(dirname "$0")"/systemd/*.service "$(dirname "$0")"/systemd/*.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable locax-maintenance.timer locax-backup.timer >/dev/null

log "done. Next: deploy the app (deploy/server/deploy.sh from your machine), then add the nginx vhost."
