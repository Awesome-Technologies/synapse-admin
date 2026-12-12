#!/usr/bin/env bash
# Shared settings of the end-to-end stack. Source this file, do not run it.

E2E_ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
export E2E_ROOT_DIR
export E2E_COMPOSE_PROJECT="synapse-admin-e2e"
export SYNAPSE_DATA_DIR="${SYNAPSE_DATA_DIR:-/tmp/synapse}"
export SYNAPSE_ADMIN_BASE_URL="${SYNAPSE_ADMIN_BASE_URL:-http://127.0.0.1:8080}"
export SYNAPSE_BASE_URL="${SYNAPSE_BASE_URL:-http://127.0.0.1:8008}"
export E2E_BASE_URL="${E2E_BASE_URL:-${SYNAPSE_ADMIN_BASE_URL}}"

e2e_compose() {
  docker compose -f "${E2E_ROOT_DIR}/docker-compose.yml" --project-name "${E2E_COMPOSE_PROJECT}" "$@"
}
