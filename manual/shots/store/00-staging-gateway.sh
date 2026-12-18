#!/usr/bin/env bash
# A second gateway on 4506 that serves 127.0.0.1 as the STAGING host (the stack's own gateway serves only live).
# Start after up.sh 4500 + 00-setup.mjs; 04-open.mjs needs it.
cd "${REPO:?set REPO=<aegis-source>}"
DD=/Users/firstz/Downloads/aegis-manual-starter/stacks/4500
lsof -ti tcp:4506 | xargs kill 2>/dev/null
APPSTORE_DATA_DIR=$DD SESSION_SECRET=dev-secret PORT=4506 HOST_TO_MODE="127.0.0.1=staging" \
  CONSOLE_BASE_URL="http://localhost:4500" APPS_BASE_URL="http://localhost:4501" \
  nohup pnpm --filter @appstore/gateway exec tsx src/index.ts > "$DD/gw-staging.out" 2>&1 &
sleep 12; echo "staging gateway on http://127.0.0.1:4506"
