#!/usr/bin/env bash
# Runs the whole end-to-end test in Docker: every stage of stack.sh, each of them timed.

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=scripts/e2e/env.sh
source "${HERE}/env.sh"

cleanup() {
  if [[ "${KEEP_E2E_STACK:-0}" == "1" ]]; then return; fi
  if [[ "${E2E_RUN_STATUS:-0}" != "0" ]]; then return; fi
  "${HERE}/stack.sh" down
}

trap cleanup EXIT

E2E_RUN_STATUS=1

"${HERE}/timed.sh" "Pull Synapse image" "${HERE}/stack.sh" pull
"${HERE}/timed.sh" "Generate Synapse config" "${HERE}/stack.sh" prepare
"${HERE}/timed.sh" "Build synapse-admin image" "${HERE}/stack.sh" build
"${HERE}/timed.sh" "Start stack" "${HERE}/stack.sh" up
"${HERE}/timed.sh" "Wait for services" "${HERE}/stack.sh" wait
"${HERE}/timed.sh" "Run Playwright tests" "${HERE}/stack.sh" test

E2E_RUN_STATUS=0
