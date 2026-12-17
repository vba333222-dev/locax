#!/usr/bin/env bash
# Runs ON THE SERVER as root:  [ALIASES="www.example.com old.host"] [ADMIN_HOST=control.example.com] bash enable-site.sh <host> [<admin-ip> ...]
# ALIASES: other names that redirect to <host>; they share its certificate.
# ADMIN_HOST (default control.<host>): the only name /admin answers on; it gets its own certificate.
# Without an admin IP the admin host is reachable from anywhere (staff travel and change networks; login and TOTP guard it). With one or more, only from those.
# Puts LocaX's vhost into aaPanel's nginx, gets a Let's Encrypt certificate, and reloads nginx only if the config tests clean.
set -euo pipefail
HOST="${1:?usage: enable-site.sh <host> [<admin-ip>...]}"; shift
DIR="$(dirname "$0")/nginx"
VHOST=/www/server/panel/vhost/nginx/locax.conf
NGINX=/www/server/nginx/sbin/nginx
ALLOW=''
[ $# -eq 0 ] || ALLOW=$(printf '  allow %s;\n' "$@"; echo '  deny all;')

ALIASES="${ALIASES:-}"
ADMIN_HOST="${ADMIN_HOST:-control.$HOST}"
render() {
  local f; f=$(sed "s/__HOST__/$HOST/g; s/__ALIASES__/$ALIASES/g; s/__ADMIN_HOST__/$ADMIN_HOST/g" "$1")
  [ -n "$ALIASES" ] || f=$(printf '%s\n' "$f" | sed '/__ALIAS_BEGIN__/,/__ALIAS_END__/d')
  printf '%s\n' "$f" | awk -v allow="$ALLOW" '{ if ($0 ~ /__ADMIN_ALLOW__/) print allow; else print }'
}
reload() { $NGINX -t && $NGINX -s reload; }

DOMAINS=$(for d in $HOST $ALIASES; do printf -- '-d %s ' "$d"; done)
# a new certificate when there is none, or when an alias is not on it yet
if [ ! -f "/etc/letsencrypt/live/$HOST/fullchain.pem" ] || ! (for d in $ALIASES; do openssl x509 -in "/etc/letsencrypt/live/$HOST/fullchain.pem" -noout -ext subjectAltName | grep -q "DNS:$d" || exit 1; done); then
  render "$DIR/locax-http.conf" > "$VHOST"
  reload || { rm -f "$VHOST"; echo "nginx test failed; vhost removed" >&2; exit 1; }
  # shellcheck disable=SC2086
  certbot certonly --webroot -w /www/wwwroot/locax-acme $DOMAINS --cert-name "$HOST" --expand --non-interactive --agree-tos --register-unsafely-without-email \
    --deploy-hook "$NGINX -s reload"
fi
# the admin host's own certificate, through a temporary port-80 vhost so the live site keeps running
if [ ! -f "/etc/letsencrypt/live/$ADMIN_HOST/fullchain.pem" ]; then
  ACME=/www/server/panel/vhost/nginx/locax-acme.conf
  printf 'server { listen 80; server_name %s; location ^~ /.well-known/acme-challenge/ { root /www/wwwroot/locax-acme; } }\n' "$ADMIN_HOST" > "$ACME"
  reload || { rm -f "$ACME"; echo "nginx test failed" >&2; exit 1; }
  certbot certonly --webroot -w /www/wwwroot/locax-acme -d "$ADMIN_HOST" --cert-name "$ADMIN_HOST" --non-interactive --agree-tos --register-unsafely-without-email \
    --deploy-hook "$NGINX -s reload" || { rm -f "$ACME"; $NGINX -s reload; exit 1; }
  rm -f "$ACME"
fi
cp "$VHOST" "$VHOST.bak" 2>/dev/null || true
render "$DIR/locax.conf" > "$VHOST"
if ! reload; then
  [ -f "$VHOST.bak" ] && mv "$VHOST.bak" "$VHOST" || rm -f "$VHOST"
  $NGINX -s reload || true
  echo "nginx test failed; previous LocaX vhost restored" >&2; exit 1
fi
echo "LocaX is served at https://$HOST${ALIASES:+ (redirects: $ALIASES)} (admin: https://$ADMIN_HOST, allowed from: ${*:-anywhere})"
