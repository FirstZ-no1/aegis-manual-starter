#!/usr/bin/env bash
# One-command local dev: seeds the fake backend, starts the console API + gateway +
# Vite dev server with matching env, and generates some usage so the storefront
# shows "N users" + Trending. No GCP/Java needed.
#
#   bash scripts/dev-local.sh            # -> open http://localhost:5173
#   DATA_DIR=/tmp/foo bash scripts/dev-local.sh
#
#   PLAN=pilot bash scripts/dev-local.sh   # run LICENSED on a real control plane, on a plan that
#                                          # LACKS Insights / member groups / builder kit rules
#
# Why PLAN exists: with no licence server the fake backend is deliberately UNLIMITED, so every feature is
# on and no plan badge can ever render — there is nothing to look at. PLAN=<packageId> starts a real
# license-api next to the store, mints a tenant on that package and wires the store to it with the same
# single opaque LICENSE_KEY a real store is provisioned with, so the licence path under test is the real
# one. Packages come from scripts/license-seed.mjs (`pilot`, `starter`, `pro`, `enterprise`).
#
# Sign in: the SPA uses a dev email (no Google). Use the admin below to see Console.
# Ctrl+C stops everything (or run scripts/dev-stop.sh).
set -uo pipefail
REPO="${REPO:?set REPO=<path to the unzipped aegis-source>}"; cd "$REPO"

DATA_DIR="${DATA_DIR:-/tmp/appstore-dev}"
ADMIN="${BOOTSTRAP_ADMIN:-picha@company.co.th}"
B=${BASE:-4310}; CON=$B; GW=$((B+1)); WEB=$((B+2)); WK=$((B+3)); RT=$((B+4)); EX=$((B+5)); LIC=$((B+6))   # uncommon ports (avoid the usual 8080/5173 clashes); WK = App-Patches worker, RT = app-runtime, EX = server-code executor, LIC = license control plane (PLAN=… only)
# PLAN=<packageId> ⇒ run licensed against a real control plane (see the header). Empty = the unlimited
# fake-backend default every other local run uses.
PLAN="${PLAN:-}"
LIC_DATA=""; LICP=""; LKEY=""
# §runtime-split — OFF by default (one process, one log, fast loop). SPLIT_RUNTIME=1 starts a SECOND console
# process as the app-runtime plane and points the gateway's /api/internal/* proxy + the executor callback at
# it, which is the only way to exercise the real routing locally.
SPLIT_RUNTIME="${SPLIT_RUNTIME:-0}"
RT_URL=""; [ "$SPLIT_RUNTIME" = "1" ] && RT_URL="http://localhost:${RT}"
RTP=""
SECRET="dev-secret"                       # shared by console + gateway (session + stats ingest)
CONSOLE="http://localhost:${WEB}"         # SPA origin (Vite proxies /api -> :CON)
APPS="http://localhost:${GW}"             # gateway serves hosted apps
WEBP=""

# Free OUR OWN ports only. This used to also `pkill -f "exec tsx"`, which killed every tsx process on
# the machine — including an e2e run's console/gateway/executor, since those start the same way.
# Restarting dev-local while the suite was running made it fail in hundreds of unrelated assertions,
# and nothing in the output pointed here. The lsof line already covers every port this script binds.
echo ">> freeing ports"; lsof -ti tcp:${CON},${GW},${WEB},${WK},${RT},${EX},${LIC} 2>/dev/null | xargs kill 2>/dev/null; sleep 1

echo ">> building @appstore/shared"; pnpm --filter @appstore/shared build >/dev/null

echo ">> seeding ${DATA_DIR}"; bash scripts/seed-local.sh "${DATA_DIR}" >/dev/null; grep -rliI "muze" "${DATA_DIR}" 2>/dev/null | while read -r f; do perl -pi -e "s/muze\\.co\\.th/company.co.th/g; s/Muze/Company/g; s/muze/company/g" "$f"; done; echo "   seeded (admin: ${ADMIN})"

# ---- optional: a real license control plane, so plan gating (and its badges) actually apply ----------
if [ -n "$PLAN" ]; then
  LIC_DATA="$(mktemp -d)"
  echo ">> starting license control plane (:${LIC}) on package '${PLAN}'"
  node scripts/license-seed.mjs "${LIC_DATA}" >/dev/null
  LICENSE_DATA_DIR="${LIC_DATA}" BOOTSTRAP_ADMIN="${ADMIN}" SESSION_SECRET="${SECRET}" AUTH_DEV=1 \
    LICENSE_SERVER_URL="http://localhost:${LIC}" PORT=${LIC} \
    pnpm --filter @appstore/license-api exec tsx src/index.ts >"${LIC_DATA}/api.log" 2>&1 &
  LICP=$!
  for i in $(seq 1 60); do curl -sf "http://localhost:${LIC}/healthz" >/dev/null 2>&1 && break; sleep 0.5; done
  # One opaque key carries the server URL + tenant token, exactly as provisioning hands it to a store.
  LKEY=$(curl -s -X POST -H "x-goog-authenticated-user-email: ${ADMIN}" -H 'content-type: application/json' \
    -d "{\"tenantId\":\"devstore\",\"company\":\"Dev Store\",\"packageId\":\"${PLAN}\",\"hostingCase\":\"managed\"}" \
    "http://localhost:${LIC}/api/tenants" | python3 -c 'import sys,json;print(json.load(sys.stdin).get("licenseKey",""))' 2>/dev/null)
  case "$LKEY" in
    mzlic_v1_*) echo "   tenant 'devstore' on '${PLAN}' — licence key minted" ;;
    *) echo "   !! could not mint a licence key (see ${LIC_DATA}/api.log) — is '${PLAN}' a seeded package?"; echo "   !! continuing UNLICENSED, so no plan badge will show"; LKEY="" ;;
  esac
fi

echo ">> starting console API (:${CON}) + gateway (:${GW}) + App-Patches worker (:${WK}) + executor (:${EX})"
# API_BASE_URL is the console's own base (the worker calls back here). APP_PATCH_URL turns App Patches ON.
APPSTORE_DATA_DIR="${DATA_DIR}" BOOTSTRAP_ADMIN="${ADMIN}" SESSION_SECRET="${SECRET}" PORT=${CON} \
  APPS_BASE_URL="${APPS}" STAGING_BASE_URL="${APPS}" CONSOLE_BASE_URL="${CONSOLE}" API_BASE_URL="http://localhost:${CON}" \
  APP_PATCH_URL="http://localhost:${WK}" APP_PATCH_SECRET="${SECRET}" APP_RUNTIME_URL="${RT_URL}" \
  EXECUTOR_URL="http://localhost:${EX}" LICENSE_KEY="${LKEY}" \
  pnpm --filter @appstore/console-api exec tsx src/index.ts >"${DATA_DIR}/con.log" 2>&1 &
CP=$!
# §runtime-split — the app-runtime plane: same image, same data dir, own port. It points APP_RUNTIME_URL at
# ITSELF so the callback it hands the executor comes back here, exactly as in production.
if [ "$SPLIT_RUNTIME" = "1" ]; then
  echo ">> starting app-runtime plane (:${RT})"
  APPSTORE_DATA_DIR="${DATA_DIR}" BOOTSTRAP_ADMIN="${ADMIN}" SESSION_SECRET="${SECRET}" PORT=${RT} \
    APPS_BASE_URL="${APPS}" STAGING_BASE_URL="${APPS}" CONSOLE_BASE_URL="${CONSOLE}" API_BASE_URL="http://localhost:${CON}" \
    APP_PATCH_URL="http://localhost:${WK}" APP_PATCH_SECRET="${SECRET}" APP_RUNTIME_URL="${RT_URL}" \
    EXECUTOR_URL="http://localhost:${EX}" LICENSE_KEY="${LKEY}" \
    pnpm --filter @appstore/console-api exec tsx src/index.ts >"${DATA_DIR}/rt.log" 2>&1 &
  RTP=$!
fi
APPSTORE_DATA_DIR="${DATA_DIR}" SESSION_SECRET="${SECRET}" PORT=${GW} HOST_TO_MODE="localhost=live" \
  CONSOLE_BASE_URL="http://localhost:${CON}" APPS_BASE_URL="${APPS}" APP_RUNTIME_URL="${RT_URL}" \
  pnpm --filter @appstore/gateway exec tsx src/index.ts >"${DATA_DIR}/gw.log" 2>&1 &
GP=$!
# §27 executor — the server-code sandbox. Node fallback (EXECUTOR_ALLOW_NODE=1), so no Deno is needed
# locally; prod uses Deno. Without this the console reports server code AND scheduled jobs as "not set up
# on this store", which reads as broken when you are only trying to look at the UI.
EXECUTOR_ALLOW_NODE=1 EXECUTOR_RUNTIME=node SESSION_SECRET="${SECRET}" PORT=${EX} \
  pnpm --filter @appstore/executor exec tsx src/index.ts >"${DATA_DIR}/ex.log" 2>&1 &
EXP=$!
# §App-Patches worker — credential-light; APP_PATCH_SECRET matches the console. Capture LLM ⇒ no key needed.
APP_PATCH_SECRET="${SECRET}" PORT=${WK} \
  pnpm --filter @appstore/app-patch exec tsx src/index.ts >"${DATA_DIR}/wk.log" 2>&1 &
WKP=$!

trap 'echo; echo ">> stopping"; kill ${CP} ${GP} ${WKP} ${RTP} ${EXP} ${WEBP} ${LICP} 2>/dev/null; exit 0' INT TERM

printf ">> waiting for API"
for i in $(seq 1 60); do curl -sf "http://localhost:${CON}/api/config" >/dev/null 2>&1 && break; printf .; sleep 0.5; done; echo " up"   # /api/config: a licensed store answers nothing else before its first heartbeat

# A licensed store is FAIL-CLOSED until it has an entitlement: before the first heartbeat every metered
# action answers 402 and the console looks broken rather than plan-limited. Real stores get this from the
# Cloud Scheduler heartbeat job; locally we just call it once.
if [ -n "$LKEY" ]; then
  printf ">> licence heartbeat"
  for i in $(seq 1 20); do
    curl -s -X POST -H "x-ingest-secret: ${SECRET}" "http://localhost:${CON}/api/internal/license/heartbeat" 2>/dev/null | grep -q '"ok":true' && break
    printf .; sleep 0.5
  done
  PKG=$(curl -s -H "x-goog-authenticated-user-email: ${ADMIN}" "http://localhost:${CON}/api/capabilities" | python3 -c 'import sys,json;print(json.load(sys.stdin).get("package") or "?")' 2>/dev/null)
  echo " entitlement cached (package: ${PKG:-?})"
fi

echo ">> generating sample usage (so cards show users + Trending)"
seed_usage() { local slug=$1 n=$2 i; for i in $(seq 1 "${n}"); do
  curl -s -X POST -H "x-ingest-secret: ${SECRET}" -H 'content-type: application/json' \
    -d "{\"slug\":\"${slug}\",\"email\":\"user${i}@dev.local\"}" "http://localhost:${CON}/api/ingest/open" >/dev/null; done; }
seed_usage expense-tracker 24; seed_usage meeting-rooms 18; seed_usage okr-board 3
seed_usage lunch-vote 31; seed_usage standup-notes 9; seed_usage wfh-planner 14
seed_usage asset-log 2; seed_usage kudos-wall 27
echo "   done (lunch-vote + kudos-wall should show Trending)"

echo ">> starting web (Vite :${WEB})"
VITE_API_PROXY="http://localhost:${CON}" pnpm --filter @appstore/console-web dev --port ${WEB} --strictPort >"${DATA_DIR}/web.log" 2>&1 &
WEBP=$!
sleep 2

cat <<EOF

  READY -> open  ${CONSOLE}
     - First load: sign in with the dev email box -> use  ${ADMIN}  (admin)
     - Store shows seeded apps + usage; open one -> served by the gateway (${APPS})
     - App Patches (admin -> App Patches): a seeded OPEN run is ready (only one may be open at a time).
       Default = awaiting_approval (decide-later / per-app action flow). For the Cancel-scan flow instead:
       APP_PATCH_SEED_RUN=scanning bash scripts/dev-local.sh   (or =none for a clean slate).
       expense-tracker + lunch-vote are the seeded "affected" apps.
     - Scheduled jobs: My Apps -> OKR Board -> "Scheduled jobs" (one healthy hourly, one STOPPED after
       5 failures). Admin view + the store-wide stop: Console -> Server Access -> Monitor. Store totals:
       Overview -> Store usage. The "Scheduled" badge + filter chip show on every app list.
       Nothing fires on its own here (no Cloud Scheduler) -- to run the due ones once:
         curl -X POST -H "x-ingest-secret: ${SECRET}" http://localhost:${CON}/api/internal/server/schedule-sweep
     - Time zone: Store Settings -> General, at the bottom (seeded Asia/Bangkok).$([ -n "$PLAN" ] && cat <<PLANNOTE

     - PLAN=${PLAN} — LICENSED against the local control plane on :${LIC}. The seeded plane has "terms" v1
       PUBLISHED, so the FIRST thing you see after signing in is the CONSENT SCREEN (console); an app on
       ${APPS} redirects to the gateway's own /__/consent. Accept once; publish a new version in the
       licence console (Consents -> terms -> edit -> Publish v2) and everyone is asked again.
       Where the plan badges show:
         * side nav -> "Insights" (badged; the page itself explains the plan)
         * My Apps -> any LIVE app -> the "Insights" tab (badged; same message)
         * Store Settings -> "Member groups" tab (badged; 2 seeded groups, read-only)
         * Store Settings -> "Builder Kit Rules" tab (badged; 3 seeded rules, read-only)
       Compare against a plan that INCLUDES them:  PLAN=enterprise bash scripts/dev-local.sh
       Licence console for this store: bash scripts/license-dev.sh (separate ports), or flip the tenant:
         curl -X POST -H 'content-type: application/json' -H 'x-goog-authenticated-user-email: ${ADMIN}' \\
           -d '{"packageId":"enterprise"}' http://localhost:${LIC}/api/tenants/devstore -X PATCH
         curl -X POST -H "x-ingest-secret: ${SECRET}" http://localhost:${CON}/api/internal/license/heartbeat
PLANNOTE
)
     - Logs: ${DATA_DIR}/{con,gw,web,wk,ex}.log$([ "$SPLIT_RUNTIME" = "1" ] && echo " + rt.log (app-runtime plane, :${RT})")
     - App-runtime split: $([ "$SPLIT_RUNTIME" = "1" ] && echo "ON — app calls go to :${RT}, the console keeps the SPA" || echo "off (SPLIT_RUNTIME=1 to run app traffic on its own process)")
  Press Ctrl+C to stop (or: bash scripts/dev-stop.sh)
EOF

wait ${WEBP}
