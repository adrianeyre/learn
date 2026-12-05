#!/usr/bin/env bash
# Creates the Practice Repository used by the SOLID Principles Course (PRD §10.7): a small Learn Café
# ordering system in Python that starts tangled, with one commit per principle as it is refactored.
#
#   bash src/practice/solid-practice/setup.sh                 creates ./learn-solid-practice
#   bash src/practice/solid-practice/setup.sh ~/somewhere     creates it somewhere else
#   bash src/practice/solid-practice/setup.sh --force DIR     replaces DIR if it already exists
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer; the café code needs Python 3.12
# or newer and pytest (see requirements.txt in the new repository). It never touches your global Git
# settings: the name, email and options it needs are set inside the practice repository only.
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
TARGET="${TARGET:-learn-solid-practice}"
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
  when="2026-01-12T09:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }
# branch NAME DIR MESSAGE — a side branch from the current commit, with one snapshot on it.
branch() {
  git switch --quiet --create "$1"
  snapshot "$2" "$3"
  git switch --quiet -
}

# ---- main: the café, refactored one principle at a time ------------------------------------
snapshot 01-tangled "Start the Learn Café ordering system"
tags lesson-1-start lesson-2-start
branch receipt-change-tangled branch-receipt-change-tangled "Show the total in capitals on receipts"

snapshot 02-single-responsibility "Split OrderSystem into parts that each have one job"
tags lesson-2-done lesson-3-start
branch receipt-change-split branch-receipt-change-split "Show the total in capitals on receipts"
branch student-discount-before branch-student-discount-before "Add a 10% student discount"

snapshot 03-open-closed "Let new discounts plug in without changing PriceCalculator"
tags lesson-3-done lesson-4-start
branch student-discount-after branch-student-discount-after "Add a 10% student discount"

snapshot 04-liskov-substitution "Make the gift card keep the payment promise"
tags lesson-4-done lesson-5-start

snapshot 05-interface-segregation "Split the kitchen device interface into small ones"
tags lesson-5-done lesson-6-start

snapshot 06-dependency-inversion "Give OrderService its receipt printer instead of making one"
tags lesson-6-done lesson-7-start

git switch --quiet --create loyalty-card
snapshot 07-refactoring-with-solid "Add a loyalty card discount"
git switch --quiet main
git merge --quiet --ff-only loyalty-card
tags lesson-7-done lesson-8-start
branch over-engineered-sign branch-over-engineered-sign "Make the window sign extensible"

cat <<EOF
✓ Created the practice repository in $TARGET

  main                    the café after every SOLID refactoring
  lesson-N-start          where Lesson N starts (N = 1 to 8): git switch --create lesson-N lesson-N-start
  lesson-N-done           how Lesson N ends (N = 2 to 7)
  receipt-change-tangled  a small receipt change, before Single Responsibility
  receipt-change-split    the same change, after it
  student-discount-before a new discount, before Open/Closed
  student-discount-after  the same discount, after it
  loyalty-card            a new discount on the finished café
  over-engineered-sign    the window sign, with far too many layers

  Next: cd $TARGET, then set up Python with the steps in README.md
EOF
