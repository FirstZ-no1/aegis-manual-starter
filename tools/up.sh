#!/usr/bin/env bash
# usage: REPO=<aegis-source> up.sh BASE  -> starts an isolated local store (fresh seed); console at http://localhost:$((BASE+2))
# Branded as "AEGIS Store" (generic; sample people use company.co.th). Run again to reset to the clean seed.
set -u
BASE=${1:?BASE port, e.g. 4400}; : "${REPO:?set REPO=<path to the unzipped aegis-source>}"
K="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; DD="$K/stacks/$BASE"; rm -rf "$DD"; mkdir -p "$DD"
ADMIN=picha@company.co.th; CON=$BASE
for p in $BASE $((BASE+1)) $((BASE+2)) $((BASE+3)) $((BASE+4)) $((BASE+5)) $((BASE+6)); do lsof -ti tcp:$p | xargs kill 2>/dev/null; done
BASE=$BASE DATA_DIR=$DD REPO=$REPO nohup bash "$K/tools/stack.sh" > "$DD/stack.out" 2>&1 &
for i in $(seq 1 180); do grep -q "READY" "$DD/stack.out" 2>/dev/null && break; sleep 1; done
grep -q "READY" "$DD/stack.out" || { echo "store did not start: see $DD/stack.out"; exit 1; }
H="x-goog-authenticated-user-email: $ADMIN"
curl -s -X PUT -H "$H" -H 'content-type: application/json' -d "{\"storeName\":\"${STORE_NAME:-AEGIS Store}\"}" http://localhost:$CON/api/admin/branding >/dev/null
for p in logo logo-dark favicon; do [ -f "$K/brand/$p.bin" ] && curl -s -X PUT -H "$H" -H 'content-type: image/png' --data-binary @"$K/brand/$p.bin" http://localhost:$CON/api/admin/branding/$p >/dev/null; done
for i in $(seq 1 30); do curl -sf http://localhost:$((BASE+2))/ >/dev/null && break; sleep 1; done
echo "UP base=$BASE console=http://localhost:$((BASE+2)) apps=http://localhost:$((BASE+1)) api=http://localhost:$CON data=$DD"
