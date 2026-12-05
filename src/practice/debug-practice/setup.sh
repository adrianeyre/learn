#!/usr/bin/env bash
# Creates the Practice Repository used by the Debugging & Troubleshooting Course (PRD §10.29): the Learn Café's till
# in plain Python (orders, the bill, receipts, loyalty points, stock and the end-of-day report), with one planted bug
# per Lesson. Every Lesson has a tag where its bug is in place and a tag where it's fixed, so Lessons can be taken in
# any order.
#
#   bash src/practice/debug-practice/setup.sh                 creates ./learn-debug-practice
#   bash src/practice/debug-practice/setup.sh ~/somewhere     creates it somewhere else
#   bash src/practice/debug-practice/setup.sh --force DIR     replaces DIR if it already exists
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
      sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    -*)
      echo "Unknown option: $arg (try --help)" >&2
      exit 2
      ;;
    *) TARGET="$arg" ;;
  esac
done
TARGET="${TARGET:-learn-debug-practice}"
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

# Every commit gets a fixed date, so commit ids are identical everywhere. DAY and TICK move the clock on: each Lesson
# is on its own day (Lesson 7's history spreads over the days before it), a few minutes apart.
DAY="2026-04-30"
TICK=0
on() {
  DAY="$1"
  TICK=0
}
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
  when="${DAY}T09:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# lesson N SLUG START DONE — one Lesson on a history of its own: a single commit with the café and Lesson N's bug
# (on an orphan branch, deleted once the tags are made, so there's no earlier commit to compare with that would give
# the bug away), then the fix.
lesson() {
  git switch --quiet --orphan "building-$1"
  cp -R "$SNAPSHOTS/00-cafe/." .
  snapshot "$2-start" "$3"
  git tag "lesson-$1-start"
  snapshot "$2-done" "$4"
  git tag "lesson-$1-done"
  git switch --quiet main
  git branch --quiet -D "building-$1"
}

# ---- main: the café with no bugs planted ----------------------------------------------------------------------
snapshot 00-cafe "The Learn Café's till: orders, bills, receipts, loyalty, stock and the day report"
git tag v1.0

on 2026-05-11
lesson 1 01-mindset "The Learn Café's till, for Lesson 1: a receipt that doesn't add up" \
  "Count every item's quantity in the subtotal, so receipts add up"
on 2026-05-12
lesson 2 02-tracebacks "The Learn Café's till, for Lesson 2: the new kiosk's orders crash the till" \
  "Read order times with fromisoformat, so kiosk times with milliseconds work"
on 2026-05-13
lesson 3 03-repro "The Learn Café's till, for Lesson 3: a customer's missing loyalty points" \
  "Count a typed-in card the same as a scanned one"
on 2026-05-14
lesson 4 04-logging "The Learn Café's till, for Lesson 4: a bill that's too cheap" \
  "Count a meal deal for each coffee and pastry pair, and log how each bill is worked out"
on 2026-05-15
lesson 5 05-pdb "The Learn Café's till, for Lesson 5: the till says it's out of coffee beans" \
  "Work out each ingredient from the line's quantity, not the last ingredient's amount"
on 2026-05-16
lesson 6 06-narrowing "The Learn Café's till, for Lesson 6: one of Saturday's 64 orders breaks the day report" \
  "Turn quantities into numbers, so a kiosk's \"2\" is 2"

# ---- Lesson 7: v1.0 and 30 commits of everyday changes; one of them breaks loyalty points ------------------------
git switch --quiet --detach v1.0
n=0
# step NN-SLUG MESSAGE — one of the 30 commits: three a day (at 09:01, 09:21 and 09:41), from 1 to 10 May 2026.
step() {
  n=$((n + 1))
  DAY="2026-05-$(printf '%02d' $(((n - 1) / 3 + 1)))"
  TICK=$(((n - 1) % 3 * 20))
  snapshot "07-bisect/$1" "$2"
}
step 01-mocha "Add a mocha to the menu"
step 02-recipe-test "Check that every menu item has a recipe"
step 03-hot-chocolate "Add hot chocolate"
step 04-thank-you "Thank customers at the bottom of every receipt"
step 05-readme-commands "Explain what each command prints"
step 06-banana-bread "Add banana bread"
step 07-friends-voucher-test "Test the FRIENDS20 voucher"
step 08-iced-latte "Add an iced latte"
step 09-items-sold "Show how many items were sold on the day report"
step 10-items-sold-test "Test the items sold line"
step 11-chai-latte "Add a chai latte"
step 12-readme-meal-deal "Explain the offers in the README"
step 13-bill-docstring "Say what each part of a bill is"
step 14-scone "Add a scone"
step 15-members "Count loyalty members on the day report"
step 16-members-test "Test the members line"
step 17-tidy-loyalty "Tidy up loyalty.py"
step 18-earl-grey "Add Earl Grey"
step 19-club-docstring "Say what the loyalty club keeps"
step 20-sausage-roll "Add a sausage roll"
step 21-weekday "Show the day of the week on receipts"
step 22-carrot-cake "Add carrot cake"
step 23-more-croissants "Start each day with 40 croissants"
step 24-busy-day-test "Test the reorder list after a busy day"
step 25-oat-latte "Add an oat latte"
step 26-readme-new-item "Explain how to add a menu item"
step 27-menu-command "Add a menu command"
step 28-menu-command-test "Test the menu command"
step 29-flapjack "Add a flapjack"
step 30-voucher-on-receipt "Say which voucher was used on the receipt"
git tag lesson-7-start
on 2026-05-17
snapshot 07-bisect-done "Give a point for every whole pound again: round down, not to the nearest pound"
git tag lesson-7-done
git switch --quiet main

on 2026-05-18
lesson 8 08-hiding "The Learn Café's till, for Lesson 8: bugs that hide" \
  "Happy hour in café time, in whole pence, and a new notes list for every receipt"
on 2026-05-19
lesson 9 09-unfamiliar "The Learn Café's till, for Lesson 9: the day report's top sellers" \
  "Put the best sellers first on the day report"
on 2026-05-20
lesson 10 10-after-the-fix "The Learn Café's till, for Lesson 10: Saturday's stock report" \
  "Reorder stock at its reorder level too, with a test and a write-up"

cat <<MSG
✓ Created the practice repository in $TARGET

  main               the café with no bugs planted (tagged v1.0)
  lesson-N-start     Lesson N's bug, ready to find (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done      the same bug fixed, with a test that would have caught it

  Next: cd $TARGET, then set up Python with the steps in README.md
MSG
