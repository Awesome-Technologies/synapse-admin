#!/usr/bin/env bash
# Runs a command and reports how long it took, so that setup and installation times can be told apart from the
# time the tests need. In GitHub Actions the timings are collected in a table of the job summary.
#
# Usage: timed.sh <label> <command> [arguments...]

set -uo pipefail

label="${1:?Usage: timed.sh <label> <command> [arguments...]}"
shift

started_at="$(date +%s)"
"$@"
status=$?
seconds=$(($(date +%s) - started_at))

result="passed"
[[ "${status}" == "0" ]] || result="failed"

if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
  echo "::notice::${label}: ${seconds}s (${result})" >&2
  if ! grep -q '^| Step ' "${GITHUB_STEP_SUMMARY}" 2>/dev/null; then
    printf '### End-to-end timings\n\n| Step | Seconds | Result |\n|---|---:|---|\n' >>"${GITHUB_STEP_SUMMARY}"
  fi
  printf '| %s | %s | %s |\n' "${label}" "${seconds}" "${result}" >>"${GITHUB_STEP_SUMMARY}"
else
  echo "Timing: ${label}: ${seconds}s (${result})" >&2
fi

exit "${status}"
