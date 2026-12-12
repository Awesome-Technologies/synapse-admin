#!/usr/bin/env bash
# One stage of the end-to-end run per call, so that CI can time each of them on its own:
#
#   pull     pull the Synapse image
#   prepare  generate and configure the Synapse data directory (starts from scratch)
#   build    build the synapse-admin image
#   up       start Synapse and synapse-admin
#   wait     wait until both answer and register the admin account
#   test     run the Playwright tests
#   down     stop the stack and remove its volumes
#   logs     print the logs of the stack
#
# `yarn test:e2e:ci` (scripts/e2e/run.sh) runs all of them in this order.

set -euo pipefail

# shellcheck source=scripts/e2e/env.sh
source "$(dirname "${BASH_SOURCE[0]}")/env.sh"

case "${1:-}" in
  pull)
    e2e_compose pull synapse
    ;;
  prepare)
    rm -rf "${SYNAPSE_DATA_DIR}"
    "${E2E_ROOT_DIR}/scripts/e2e/prepare-synapse.sh"
    ;;
  build)
    e2e_compose build synapse-admin
    ;;
  up)
    e2e_compose up -d --no-build
    ;;
  wait)
    echo "Wait for ${SYNAPSE_ADMIN_BASE_URL}/config.json"
    node "${E2E_ROOT_DIR}/scripts/e2e/wait-for-url.mjs" "${SYNAPSE_ADMIN_BASE_URL}/config.json" 120000
    echo "Wait for ${SYNAPSE_BASE_URL}/_matrix/client/versions"
    node "${E2E_ROOT_DIR}/scripts/e2e/wait-for-url.mjs" "${SYNAPSE_BASE_URL}/_matrix/client/versions" 120000
    echo "Register admin account"
    node "${E2E_ROOT_DIR}/scripts/e2e/register-admin.mjs"
    ;;
  test)
    cd "${E2E_ROOT_DIR}"
    yarn playwright test
    ;;
  down)
    e2e_compose down -v --remove-orphans
    ;;
  logs)
    e2e_compose logs --no-color
    ;;
  *)
    echo "Usage: $0 pull|prepare|build|up|wait|test|down|logs" >&2
    exit 2
    ;;
esac
