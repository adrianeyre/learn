#!/usr/bin/env bash
# Creates the Practice Repository used by the Event-Driven Architecture Course (PRD §10.8): the Learn Café
# in Python (till, kitchen, screen, stock and loyalty) wired together by a small in-process event bus, with
# one commit per Lesson as it grows, ending with the same café running on Kafka.
#
#   bash src/practice/eda-practice/setup.sh                   creates ./learn-eda-practice
#   bash src/practice/eda-practice/setup.sh ~/somewhere       creates it somewhere else
#   bash src/practice/eda-practice/setup.sh --force DIR       replaces DIR if it already exists
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer; the café code needs Python 3.12
# or newer and pytest (see requirements.txt in the new repository), and Lesson 11 needs Docker with
# Compose. It never touches your global Git settings: they are set inside the practice repository only.
set -euo pipefail

FORCE=0
TARGET=""
for arg in "$@"; do
  case "$arg" in
    -f | --force) FORCE=1 ;;
    -h | --help)
      sed -n '2,11p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    -*)
      echo "Unknown option: $arg (try --help)" >&2
      exit 2
      ;;
    *) TARGET="$arg" ;;
  esac
done
TARGET="${TARGET:-learn-eda-practice}"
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
  when="2026-02-09T09:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }
# ---- main: the café, one commit per Lesson ---------------------------------------------------
snapshot 01-direct-calls "Start the Learn Café: the till calls every part itself"
tags lesson-1-start
snapshot 02-event-bus "Announce each order on an event bus instead of calling every part"
tags lesson-1-done lesson-2-start
snapshot 03-commands-and-events "Split messages into commands and events"
tags lesson-2-done lesson-3-start
snapshot 04-work-queue "Share drinks between baristas with a work queue in a rush"
tags lesson-3-done lesson-4-start
snapshot 05-event-carried-state "Carry the order in OrderPlaced, so nobody has to ask the till"
tags lesson-4-done lesson-5-start
snapshot 06-checkout-sagas "Add a pay-first checkout, by choreography and by orchestration"
tags lesson-5-done lesson-6-start
snapshot 07-event-store "Keep every event in an event store, and work out points from it"
tags lesson-6-done lesson-7-start
snapshot 08-dashboard "Add the manager's dashboard as a separate read model"
tags lesson-7-done
snapshot 09-unreliable-delivery "Let the bus deliver events twice or newest first, as real brokers can"
tags lesson-8-start
snapshot 10-idempotent-consumers "Handle each event only once, and never move the screen backwards"
tags lesson-8-done
snapshot 11-last-week "Keep last week's events"
snapshot 12-priced-items "Show each item's price: OrderPlaced items become (item, price) pairs"
tags lesson-9-start
snapshot 13-versioned-events "Version events, and upcast old ones as they are read"
tags lesson-9-done lesson-10-start
snapshot 14-tracing "Trace each order with correlation ids, and keep failed deliveries as dead letters"
tags lesson-10-done lesson-11-start
snapshot 15-kafka "Run the café on Kafka: a KafkaBus, a Dockerfile and compose.yaml"
tags lesson-11-done

cat <<EOF
✓ Created the practice repository in $TARGET

  main              the café after every Lesson; Lesson 11 runs it on Kafka
  lesson-N-start    where Lesson N starts (N = 1 to 11): git switch --create lesson-N lesson-N-start
  lesson-N-done     how Lesson N ends (N = 1 to 11)

  Next: cd $TARGET, then set up Python with the steps in README.md
EOF
