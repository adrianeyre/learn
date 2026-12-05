#!/usr/bin/env bash
# Runs Practice Repository test suites side by side on one CI runner (PRD §10.1), so a handful of suites share one
# runner instead of each waiting for its own (macOS runners in particular: only five run at a time).
#
# Each suite gets its own virtualenv with its first snapshot's requirements.txt, so suites that pin different
# versions can't clash, and its own log. The suites use different ports and temporary directories, so they can run
# at the same time. Every log is printed in a folded group at the end, with a table of times in the job summary,
# and the script fails if any suite failed.
#
# Usage: scripts/ci/practice-suites.sh NAME[:ARGS] ...
#   e.g. scripts/ci/practice-suites.sh tdd dsa eda:--kafka   (runs src/practice/tdd-practice/test.sh, …, src/practice/eda-practice/test.sh --kafka)
# JOBS sets how many run at once (default: the number of CPUs). Suites named in SOLO (space-separated) run afterwards,
# one at a time, because they check wall-clock timings that other suites on the same CPUs would upset.
set -uo pipefail

root="$(cd "$(dirname "$0")/../.." && pwd)"

# One suite: `practice-suites.sh --one LOGS NAME[:ARGS]` (run by xargs below).
if [ "${1:-}" = --one ]; then
  logs="$2" spec="$3"
  name="${spec%%:*}" args=""
  [ "$spec" != "$name" ] && args="${spec#*:}"
  start=$(date +%s)
  (
    set -e
    dir="$root/src/practice/$name-practice"
    reqs=("$dir"/snapshots/*/requirements.txt)
    req="${reqs[0]}"
    if [ -f "$req" ]; then
      python3 -m venv "$logs/$name.venv"
      "$logs/$name.venv/bin/pip" install --quiet --disable-pip-version-check -r "$req"
      export PATH="$logs/$name.venv/bin:$PATH" PYTHON="$logs/$name.venv/bin/python"
    fi
    # shellcheck disable=SC2086 # ARGS are separate words
    bash "$dir/test.sh" $args
  ) >"$logs/$name.log" 2>&1
  status=$?
  echo "$status $(($(date +%s) - start))" >"$logs/$name.result"
  [ "$status" = 0 ] && echo "✓ $name-practice ($(($(date +%s) - start))s)" || echo "✗ $name-practice ($(($(date +%s) - start))s)"
  exit 0
fi

[ $# -gt 0 ] || {
  echo "usage: $0 NAME[:ARGS] ..." >&2
  exit 2
}
logs="$(mktemp -d)"
trap 'rm -rf "$logs"' EXIT
jobs="${JOBS:-$(getconf _NPROCESSORS_ONLN 2>/dev/null || echo 2)}"

solo=" ${SOLO:-} "
together=() alone=()
for spec in "$@"; do
  if [[ "$solo" == *" ${spec%%:*} "* ]]; then alone+=("$spec"); else together+=("$spec"); fi
done
[ ${#together[@]} -gt 0 ] && printf '%s\n' "${together[@]}" | xargs -P "$jobs" -I {} bash "$0" --one "$logs" {}
for spec in ${alone[@]+"${alone[@]}"}; do bash "$0" --one "$logs" "$spec"; done

failed=0
summary="| Suite | Result | Time |"$'\n'"| --- | --- | ---: |"$'\n'
for spec in "$@"; do
  name="${spec%%:*}"
  read -r status seconds <"$logs/$name.result" 2>/dev/null || status=1 seconds='?'
  if [ "$status" = 0 ]; then result=passed; else result=failed failed=1; fi
  echo "::group::$name-practice: $result (${seconds}s)"
  cat "$logs/$name.log" 2>/dev/null
  echo "::endgroup::"
  [ "$status" = 0 ] || echo "::error title=$name-practice::src/practice/$name-practice/test.sh failed. Open its group above for the log."
  summary+="| $name-practice | $result | ${seconds}s |"$'\n'
done
[ -n "${GITHUB_STEP_SUMMARY:-}" ] && printf '## Practice Repositories (%s)\n\n%s\n' "${RUNNER_OS:-local}" "$summary" >>"$GITHUB_STEP_SUMMARY"
exit "$failed"
