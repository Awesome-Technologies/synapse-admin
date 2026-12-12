#!/usr/bin/env bash

set -euo pipefail

# shellcheck source=scripts/e2e/env.sh
source "$(dirname "${BASH_SOURCE[0]}")/env.sh"
ROOT_DIR="${E2E_ROOT_DIR}"

mkdir -p "${SYNAPSE_DATA_DIR}"

if [[ ! -f "${SYNAPSE_DATA_DIR}/homeserver.yaml" ]]; then
  e2e_compose run --rm synapse generate
fi

docker run --rm \
  -v "${ROOT_DIR}:/workspace" \
  -v "${SYNAPSE_DATA_DIR}:/data" \
  -w /workspace \
  node:lts \
  node ./scripts/e2e/configure-synapse.mjs /data/homeserver.yaml
