#!/usr/bin/env bash
# Creates the Practice Repository used by the Concurrency & Async Course (PRD §10.37): the Learn Café's kitchen in
# Python, where orders are tasks, baristas are workers and the stock count is shared, run with threads, processes
# and asyncio one Lesson at a time.
#
#   bash src/practice/concurrency-practice/setup.sh                 creates ./learn-concurrency-practice
#   bash src/practice/concurrency-practice/setup.sh ~/somewhere     creates it somewhere else
#   bash src/practice/concurrency-practice/setup.sh --force DIR     replaces DIR if it already exists
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer; the kitchen needs Python 3.12 or newer, and
# pytest to run its tests (see requirements.txt in the new repository). It never touches your global Git settings:
# the name, email and options it needs are set inside the practice repository only.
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
TARGET="${TARGET:-learn-concurrency-practice}"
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
# snapshot DIR MESSAGE — lays the files in snapshots/DIR over the working tree, deletes the paths listed in
# DIR/_remove.txt (if a snapshot ever needs to), and commits the result.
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
  when="2026-12-01T09:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }

# ---- main: the kitchen, one model of concurrency at a time -----------------------------------------------------
# Each lesson-N-start is lesson-(N-1)-done, or the one commit after it that adds the code Lesson N starts from.
snapshot 01-start "Start the Learn Café kitchen: one barista makes every order, one after another"
tags lesson-1-start

snapshot 02-working-or-waiting "Time how much of each run is working, and how much is waiting"
tags lesson-1-done lesson-2-start

snapshot 03-threads "Make the morning rush with a thread for every order"
tags lesson-2-done

snapshot 04-rush "Add the Saturday rush: four baristas pour from the same milk"
tags lesson-3-start
snapshot 05-race-test "Add a test that catches the lost update, expected to fail until it's fixed"
tags lesson-3-done

snapshot 06-mocha "Add the mocha station: two baristas, a milk jug and a chocolate tin"
tags lesson-4-start
snapshot 07-locks "Lock the stock count, and pick up the tools in one order"
tags lesson-4-done

snapshot 08-tills "Add the tills: they put orders on a shared counter for the baristas"
tags lesson-5-start
snapshot 09-queues "Pass orders from the tills to the baristas on a queue"
tags lesson-5-done

snapshot 10-sales-threads "Add up the tills on threads, and say whether Python has a GIL"
tags lesson-6-start
snapshot 11-processes "Add up the tills in a process each"
tags lesson-6-done lesson-7-start

snapshot 12-executors "Run the orders and the tills on a pool from concurrent.futures"
tags lesson-7-threads
snapshot 13-process-pool "Add up the tills on a process pool: one line changed"
tags lesson-7-done

snapshot 14-async-blocking "Make the morning rush with asyncio, on one thread"
tags lesson-8-start
snapshot 15-async "Await the machine instead of blocking the event loop"
tags lesson-8-done

snapshot 16-server "Add the kitchen server and a client that orders one drink at a time"
tags lesson-9-start
snapshot 17-together "Order every drink at once, and give up on any that take too long"
tags lesson-9-done lesson-10-start

snapshot 18-compare "Compare every model side by side, and write down how to choose"
tags lesson-10-done

cat <<EOF
✓ Created the practice repository in $TARGET

  main              the kitchen after every Lesson (the same commit as lesson-10-done)
  lesson-N-start    where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done     how Lesson N ends (N = 1 to 10)
  lesson-7-threads  Lesson 7's pools, before the tills move to a process pool

  Next: cd $TARGET, then set up Python with the steps in README.md
EOF
