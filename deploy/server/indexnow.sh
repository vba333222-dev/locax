#!/usr/bin/env bash
# Tell IndexNow engines (Bing, Yandex, Seznam, Naver…) every URL in the live sitemap changed. Never fails a deploy.
# The key is public by design: it is served at /<key>.txt so the engines can check the ping is ours.
set -uo pipefail
SITE="${1:-https://loca.exchange}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
KEY="$(basename "$(ls "$ROOT"/apps/web/public/*.txt | grep -E '/[0-9a-f]{32}\.txt$' | head -1)" .txt)"
URLS="$(curl -fsS --max-time 20 "$SITE/sitemap.xml" | grep -o '<loc>[^<]*' | sed 's/<loc>//' | jq -R . | jq -sc .)" || { echo "indexnow: sitemap unreachable, skipped" >&2; exit 0; }
BODY="$(jq -nc --arg host "${SITE#https://}" --arg key "$KEY" --arg loc "$SITE/$KEY.txt" --argjson urls "$URLS" '{host:$host,key:$key,keyLocation:$loc,urlList:$urls}')"
CODE="$(curl -sS --max-time 20 -o /dev/null -w '%{http_code}' -H 'content-type: application/json; charset=utf-8' -d "$BODY" https://api.indexnow.org/indexnow)"
echo "indexnow: $(jq length <<<"$URLS") URLs → HTTP $CODE (200/202 = accepted)"
