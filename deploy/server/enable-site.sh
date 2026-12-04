#!/usr/bin/env bash
# Runs ON THE SERVER as root:  bash enable-site.sh <host> <admin-ip> [<admin-ip> ...]
# Puts LocaX's vhost into aaPanel's nginx, gets a Let's Encrypt certificate, and reloads nginx only if the config tests clean.
set -euo pipefail
HOST="${1:?usage: enable-site.sh <host> <admin-ip>...}"; shift
[ $# -ge 1 ] || { echo "give at least one admin IP for the /admin allowlist" >&2; exit 1; }
DIR="$(dirname "$0")/nginx"
VHOST=/www/server/panel/vhost/nginx/locax.conf
NGINX=/www/server/nginx/sbin/nginx
ALLOW=$(printf '    allow %s;\n' "$@")

render() { sed "s/__HOST__/$HOST/g" "$1" | awk -v allow="$ALLOW" '{ if ($0 ~ /__ADMIN_ALLOW__/) print allow; else print }'; }
reload() { $NGINX -t && $NGINX -s reload; }

if [ ! -f "/etc/letsencrypt/live/$HOST/fullchain.pem" ]; then
  render "$DIR/locax-http.conf" > "$VHOST"
  reload || { rm -f "$VHOST"; echo "nginx test failed; vhost removed" >&2; exit 1; }
  certbot certonly --webroot -w /www/wwwroot/locax-acme -d "$HOST" --non-interactive --agree-tos --register-unsafely-without-email \
    --deploy-hook "$NGINX -s reload"
fi
cp "$VHOST" "$VHOST.bak" 2>/dev/null || true
render "$DIR/locax.conf" > "$VHOST"
if ! reload; then
  [ -f "$VHOST.bak" ] && mv "$VHOST.bak" "$VHOST" || rm -f "$VHOST"
  $NGINX -s reload || true
  echo "nginx test failed; previous LocaX vhost restored" >&2; exit 1
fi
echo "LocaX is served at https://$HOST (admin allowed from: $*)"
