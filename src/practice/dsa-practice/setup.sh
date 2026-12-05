#!/usr/bin/env bash
# Creates the Practice Repository used by the Data Structures & Algorithms Course (PRD §10.27): the Learn Café's
# everyday problems (the order queue, menu lookup, a loyalty leaderboard and a delivery-route graph) in plain
# Python, with a tag where every Lesson starts and ends, so Lessons can be taken in any order.
#
#   bash src/practice/dsa-practice/setup.sh                 creates ./learn-dsa-practice
#   bash src/practice/dsa-practice/setup.sh ~/somewhere     creates it somewhere else
#   bash src/practice/dsa-practice/setup.sh --force DIR     replaces DIR if it already exists
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer; the café code needs Python 3.12 or newer and
# only the standard library (pytest runs the tests: see requirements.txt in the new repository). It never touches
# your global Git settings: the name, email and options it needs are set inside the practice repository only.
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
TARGET="${TARGET:-learn-dsa-practice}"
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
  when="2026-04-20T09:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }

# ---- main: the café's code, one structure built (or swapped in) by each Lesson ----------------------------
snapshot 01-start "Start the café's everyday problems: orders, menu, loyalty club, receipts and deliveries"
tags lesson-1-start

# Lesson 1: the same task, fast or slow, only because of the structure.
snapshot 02-sets "Keep loyalty club members in a set, so checking a card takes one step"
tags lesson-1-done lesson-2-start

# Lesson 2: an O(n²) function, found by doubling the input and timing it.
snapshot 03-big-o "Find repeat customers in one pass with a dict: O(n), not O(n²)"
tags lesson-2-done lesson-3-start

# Lesson 3: a dynamic array by hand, then Python's list.
snapshot 04-dynamic-array "Build a dynamic array by hand, to see how list grows"
tags lesson-3-done lesson-4-start

# Lesson 4: a hash table by hand, then dict and set for the menu.
snapshot 05-hash-table "Build a hash table by hand, and look menu items up in a dict"
tags lesson-4-done lesson-5-start

# Lesson 5: a stack and a queue by hand, then deque for the counter and heapq for rush orders.
snapshot 06-stacks-and-queues "Build a stack and a queue by hand; deque for the counter, heapq for rush orders"
tags lesson-5-done lesson-6-start

# Lesson 6: one recursive function rewritten as a loop.
snapshot 07-recursion "Count the menu's items with a loop and a stack, past the recursion limit"
tags lesson-6-done lesson-7-start

# Lesson 7: binary search with bisect, and insertion sort by hand.
snapshot 08-searching-and-sorting "Find receipts with bisect, build insertion sort by hand, group with a stable sort"
tags lesson-7-done lesson-8-start

# Lesson 8: the menu as a tree, and a binary search tree for the leaderboard.
snapshot 09-trees "Build the menu as a tree of nodes, and a binary search tree of loyalty points"
tags lesson-8-done lesson-9-start

# Lesson 9: breadth-first and depth-first search, and Dijkstra with heapq, on the delivery map.
snapshot 10-graphs "Find delivery routes: fewest stops, can we get there, and fastest"
tags lesson-9-done lesson-10-start

# Lesson 10: the right structure for each step of the daily report.
snapshot 11-choosing "Choose the right structure for each step of the daily report"
tags lesson-10-done

cat <<MSG
✓ Created the practice repository in $TARGET

  main               the café with every Lesson done (the same commit as lesson-10-done)
  lesson-N-start     where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done      how Lesson N ends (N = 1 to 10)

  Next: cd $TARGET, then set up Python with the steps in README.md
MSG
