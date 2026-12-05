#!/usr/bin/env bash
# Creates the Practice Repository used by the Design Patterns Course (PRD §10.11): the Learn Café's drinks
# and order flow in Python, reshaped one design pattern at a time, with a tag at every Lesson's start.
#
#   bash src/practice/patterns-practice/setup.sh                creates ./learn-patterns-practice
#   bash src/practice/patterns-practice/setup.sh ~/somewhere    creates it somewhere else
#   bash src/practice/patterns-practice/setup.sh --force DIR    replaces DIR if it already exists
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
TARGET="${TARGET:-learn-patterns-practice}"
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
  when="2026-04-06T09:$(printf '%02d' "$TICK"):00+00:00"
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

# ---- main: the café, reshaped by one pattern in each Lesson ---------------------------------------
snapshot 01-start "Start the café's drinks and order flow"
tags lesson-1-start lesson-2-start

# Lesson 2: Strategy. Each discount becomes its own object.
snapshot 02-strategy "Strategy: one class for each discount"
tags lesson-2-done lesson-3-start
branch student-discount branch-student-discount "Add a student discount"

# Lesson 3: Observer. Screens subscribe to the kitchen instead of being wired in.
snapshot 03-observer "Observer: screens subscribe to the kitchen"
tags lesson-3-done lesson-4-start
branch text-alert branch-text-alert "Text customers when their order is ready"

# Lesson 4: Decorator. Add-ons wrap a drink instead of being flags on it.
snapshot 04-decorator "Decorator: add-ons wrap the drink"
tags lesson-4-done

# Lesson 5: Adapter. A new card terminal that doesn't fit the till, then an adapter that makes it fit.
snapshot 05-acme-sdk "Add Acme's card terminal kit"
tags lesson-5-start
snapshot 06-adapter "Adapter: let Acme's terminal plug into the till"
tags lesson-5-done lesson-6-start

# Lesson 6: Factory. One place turns names into drinks.
snapshot 07-factory "Factory: one place that makes drinks"
tags lesson-6-done lesson-7-start

# Lesson 7: Command. Every till button press is an object that can be undone.
snapshot 08-command "Command: the till's undo button"
tags lesson-7-done lesson-8-start

# Lesson 8: State. One class for each stage of an order's journey.
snapshot 09-state "State: one class for each stage of an order"
tags lesson-8-done lesson-9-start

# Lesson 9: the Pythonic way. Discounts and listeners become plain functions.
snapshot 10-pythonic "Discounts and listeners become plain functions"
tags lesson-9-done lesson-10-start

# Lesson 10: the same small feature, buried in patterns and then kept simple.
branch pattern-overload branch-pattern-overload "Add today's special sign, with every pattern we know"
snapshot 11-special-sign "Add today's special sign, as one small function"
tags lesson-10-done

cat <<EOF
✓ Created the practice repository in $TARGET

  main                the café after every Lesson
  lesson-N-start      where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done       how Lesson N ends (N = 2 to 10)
  student-discount    a new discount added after Strategy
  text-alert          a new listener added after Observer
  pattern-overload    a small feature buried in patterns it doesn't need

  Next: cd $TARGET, then set up Python with the steps in README.md
EOF
