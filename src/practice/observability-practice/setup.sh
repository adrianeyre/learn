#!/usr/bin/env bash
# Creates the Practice Repository used by the Observability Course (PRD §10.33): the Learn Café's Orders and
# Kitchen services in plain Python (standard-library http.server), gaining structured logs, metrics and traces
# one Lesson at a time, with a tag where every Lesson starts and ends.
#
#   bash src/practice/observability-practice/setup.sh                 creates ./learn-observability-practice
#   bash src/practice/observability-practice/setup.sh ~/somewhere     creates it somewhere else
#   bash src/practice/observability-practice/setup.sh --force DIR     replaces DIR if it already exists
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer; the café code needs Python 3.12
# or newer, the OpenTelemetry API and SDK, and pytest (see requirements.txt in the new repository). It never
# touches your global Git settings: the name, email and options it needs are set inside the practice repository only.
set -euo pipefail

FORCE=0
TARGET=""
for arg in "$@"; do
  case "$arg" in
    -f | --force) FORCE=1 ;;
    -h | --help)
      sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    -*)
      echo "Unknown option: $arg (try --help)" >&2
      exit 2
      ;;
    *) TARGET="$arg" ;;
  esac
done
TARGET="${TARGET:-learn-observability-practice}"
SNAPSHOTS="$(cd "$(dirname "$0")" && pwd)/snapshots"

if [ -e "$TARGET" ]; then
  if [ "$FORCE" = 1 ]; then
    rm -rf "$TARGET"
  else
    echo "$TARGET already exists. Use --force to replace it, or choose another folder." >&2
    exit 1
  fi
fi

# Git 2.28+ is needed for `git init --initial-branch`.
version="$(git --version | sed 's/[^0-9.]*\([0-9][0-9]*\)\.\([0-9][0-9]*\).*/\1 \2/')"
set -- $version
if [ "${1:-0}" -lt 2 ] || { [ "${1:-0}" -eq 2 ] && [ "${2:-0}" -lt 28 ]; }; then
  echo "Git 2.28 or newer is needed (you have $(git --version))." >&2
  exit 1
fi

git init --quiet --initial-branch=main "$TARGET"
cd "$TARGET"

# Settings for this repo only, so the history is the same on every computer.
git config user.name "Learn Practice"
git config user.email "practice@learn.invalid"
git config commit.gpgsign false
git config tag.gpgsign false
git config core.autocrlf false
git config core.hooksPath .git/no-hooks
git config advice.detachedHead false

# Every commit gets a fixed date, a minute apart, so commit ids are identical everywhere.
TICK=0
# snapshot DIR MESSAGE — lays the files in snapshots/DIR over the working tree, deletes the paths listed
# in DIR/_remove.txt, and commits the result.
snapshot() {
  local dir="$SNAPSHOTS/$1" when
  cp -R "$dir/." .
  if [ -f _remove.txt ]; then
    while IFS= read -r path; do
      [ -n "$path" ] && git rm --quiet -- "$path"
    done <_remove.txt
    rm _remove.txt
  fi
  TICK=$((TICK + 1))
  when="2026-12-03T09:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }

# ---- main: the café, one Lesson at a time -------------------------------------------------------
# Lesson 1 explores the café as it is, so it has no -done tag: Lesson 2 starts where Lesson 1 does.
snapshot 01-start "Start the café: Orders and Kitchen services, a load script, and tools for reading telemetry"
tags lesson-1-start lesson-2-start

# Lesson 2: one JSON object per log line, with fields to filter on, and no card numbers.
snapshot 02-logs "Write structured JSON logs with logging, and keep card numbers out of them"
tags lesson-2-done lesson-3-start

# Lesson 3: a correlation ID on every log line, passed from Orders to Kitchen in a header.
snapshot 03-correlation "Give every request a correlation ID, and pass it on to the Kitchen"
tags lesson-3-done lesson-4-start

# Lesson 4: a counter, a histogram and a gauge for orders, with OpenTelemetry's metrics API.
snapshot 04-metrics "Count and time orders with OpenTelemetry metrics"
tags lesson-4-done lesson-5-start

# Lesson 5: RED metrics for the Kitchen's tickets, and USE metrics for its one oven.
snapshot 05-kitchen-metrics "Measure the Kitchen: RED for its tickets and USE for its oven"
tags lesson-5-done lesson-6-start

# Lesson 6: a span for each step of an order in the Orders service.
snapshot 06-traces "Trace each order through the Orders service"
tags lesson-6-done lesson-7-start

# Lesson 7: the Kitchen joins the trace through a traceparent header; log lines carry their trace id.
snapshot 07-propagation "Carry each trace into the Kitchen with a traceparent header, and put trace ids in the logs"
tags lesson-7-done lesson-8-start

# Lesson 8: attribute names from OpenTelemetry's semantic conventions, and a resource naming each service.
snapshot 08-otel "Name span attributes by OpenTelemetry's semantic conventions, and describe each service"
tags lesson-8-done lesson-9-start

# Lesson 9: the café's service level objectives.
snapshot 09-slo "Write the café's service level objectives"
tags lesson-9-done

# Lesson 10: a new feature makes some orders slow. Find out why from the telemetry, then fix it.
snapshot 10-loyalty "Show each customer's loyalty points on their order"
tags lesson-10-start
snapshot 11-loyalty-fast "Read each customer's points balance in one go"
tags lesson-10-done

cat <<MSG
✓ Created the practice repository in $TARGET

  main               the café after every Lesson (the same commit as lesson-10-done)
  lesson-N-start     where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done      how Lesson N ends (N = 2 to 10)

  Next: cd $TARGET, then set up Python with the steps in README.md
MSG
