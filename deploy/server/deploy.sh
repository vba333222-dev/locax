#!/usr/bin/env bash
# Deploy LocaX from your machine:  bash deploy/server/deploy.sh [ssh-host]   (default host: locax)
# Ships the committed tree (no secrets, no node_modules, no builds), then builds, migrates and restarts on the server.
set -euo pipefail
H="${1:-locax}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"

# only committed work is deployed, so every release has a name you can return to
if ! git -C "$ROOT" diff --quiet || ! git -C "$ROOT" diff --cached --quiet; then
  echo "Uncommitted changes: commit (or stash) first." >&2; exit 1
fi
REV="$(git -C "$ROOT" rev-parse --short HEAD)"
echo "== deploying $REV to $H"

rsync -az --delete \
  --exclude node_modules --exclude .next --exclude .next-live --exclude .git \
  --exclude test-results --exclude playwright-report --exclude probe-output \
  --exclude .impeccable --exclude .claude --exclude .rtk --exclude '*.tsbuildinfo' \
  --include '.env.example' --exclude '.env' --exclude '.env.*' \
  "$ROOT/" "$H:/opt/locax/app/"

ssh "$H" "REV=$REV bash /opt/locax/app/deploy/server/remote-build.sh"

# after the restart: tell search engines the pages changed
bash "$ROOT/deploy/server/indexnow.sh" || true
