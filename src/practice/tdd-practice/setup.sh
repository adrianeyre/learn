#!/usr/bin/env bash
# Creates the Practice Repository used by the Test-Driven Development Course (PRD §10.10): the Learn Café
# loyalty card in Python, test-driven from a nearly empty project, with a tag at every step of every Lesson.
#
#   bash src/practice/tdd-practice/setup.sh                 creates ./learn-tdd-practice
#   bash src/practice/tdd-practice/setup.sh ~/somewhere     creates it somewhere else
#   bash src/practice/tdd-practice/setup.sh --force DIR     replaces DIR if it already exists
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
TARGET="${TARGET:-learn-tdd-practice}"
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
  when="2026-03-02T09:$(printf '%02d' "$TICK"):00+00:00"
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

# ---- main: the loyalty card, test-driven one Lesson at a time ------------------------------------
snapshot 01-start "Start the loyalty card project"
tags lesson-1-start lesson-2-start
git switch --quiet --create no-tests
snapshot branch-no-tests "Add a quick loyalty card, without tests"
git switch --quiet --create safety-net
snapshot branch-safety-net "Add tests for the quick loyalty card"
git switch --quiet main

# Lesson 2: one turn of red, green, refactor.
snapshot 02-price-red "Red: a price shows pounds and pence"
tags lesson-2-red
snapshot 03-price-green "Green: the quickest code that passes"
tags lesson-2-green
snapshot 04-price-refactor "Refactor: work out pounds and pence properly"
tags lesson-2-done lesson-3-start

# Lesson 3: the first failing test for the card, failing for the right reason.
snapshot 05-card-red "Red: buying a drink adds a stamp"
tags lesson-3-red
snapshot 06-card-skeleton "Add an empty LoyaltyCard, so the test fails for the right reason"
tags lesson-3-right-reason
snapshot 07-card-green "Green: buying a drink adds a stamp"
tags lesson-3-done lesson-4-start

# Lesson 4: fake it, then triangulate.
snapshot 08-fake-it "Fake it: eight drinks earn a free drink"
tags lesson-4-fake-it
snapshot 09-triangulate "Red: sixteen drinks earn two free drinks"
tags lesson-4-triangulate
snapshot 10-free-drinks "Green: a free drink for every 8 stamps"
tags lesson-4-done

# Lesson 5: tests with names that say nothing, then the same tests named after what they check.
snapshot 11-redeem "Let customers redeem a free drink"
tags lesson-5-start
branch redeem-bug-before branch-redeem-bug "Tidy up redeem_free_drink"
snapshot 12-good-names "Name the redeem tests after what they check"
tags lesson-5-done
branch redeem-bug-after branch-redeem-bug "Tidy up redeem_free_drink"

# Lesson 6: the till's real devices, then test doubles that stand in for them.
snapshot 13-devices "Add the till's card reader and text messages"
tags lesson-6-start
branch real-devices branch-real-devices "Try to test the loyalty service with the real devices"
snapshot 14-service "Test-drive the loyalty service with a stub, a mock and a fake"
tags lesson-6-done lesson-7-start
branch hardwired-edges branch-hardwired-edges "Add expiring and lucky stamps with the real clock and random"

# Lesson 7: time, randomness and files, each passed in so tests can control them.
snapshot 15-edges "Add expiring stamps, lucky stamps and a JSON card store that tests control"
tags lesson-7-done

# Lesson 8: a bug report, a failing test that reproduces it, then the fix.
snapshot 16-round "Stamp a whole round of drinks at once"
tags lesson-8-start
snapshot 17-reproduce "Reproduce bug 42 with a failing test"
tags lesson-8-red
snapshot 18-fix "Fix bug 42: stamp a round one drink at a time"
tags lesson-8-done lesson-9-start

# Lesson 9: outside-in, from an acceptance test for the till screen down to the service.
snapshot 19-acceptance "Red: the till screen shows a new free drink"
tags lesson-9-acceptance
snapshot 20-till "Test-drive the till screen with a mock loyalty service"
tags lesson-9-till
snapshot 21-till-done "Green: the service tells the till what to show"
tags lesson-9-done

# Lesson 10: old code with no tests, pinned down before it is changed.
snapshot 22-legacy "Add the café's old end-of-day report"
tags lesson-10-start
snapshot 23-characterised "Pin down the old report with a characterisation test"
tags lesson-10-characterised
snapshot 24-extracted "Pull the report's sums into a function with tests"
tags lesson-10-done

cat <<EOF
✓ Created the practice repository in $TARGET

  main                  the loyalty card after every Lesson
  lesson-N-start        where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done         how Lesson N ends (N = 2 to 10)
  lesson-2-red, …       the steps in between (git tag --list shows them all)
  no-tests, safety-net  a quick loyalty card, without tests and then with them
  redeem-bug-before     a bug, caught by tests with unhelpful names
  redeem-bug-after      the same bug, caught by tests with clear names
  real-devices          a test that tries to use the till's real devices
  hardwired-edges       expiring and lucky stamps that use the real clock and random

  Next: cd $TARGET, then set up Python with the steps in README.md
EOF
