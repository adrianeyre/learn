#!/usr/bin/env bash
# Creates the Practice Repository used by the Object-Oriented Programming Course (PRD §10.41): the Learn Café
# till in Python, working and tested but procedural, turned into objects one Lesson at a time.
#
#   bash src/practice/oop-practice/setup.sh                   creates ./learn-oop-practice
#   bash src/practice/oop-practice/setup.sh ~/somewhere       creates it somewhere else
#   bash src/practice/oop-practice/setup.sh --force DIR       replaces DIR if it already exists
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer; the till needs Python 3.12 or newer,
# and pytest and mypy (see requirements.txt in the new repository). It never touches your global Git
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
TARGET="${TARGET:-learn-oop-practice}"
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
  when="2026-12-01T09:$(printf '%02d' "$TICK"):00+00:00"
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

# ---- main: the till, a little more object-oriented after every Lesson ---------------------------
snapshot 01-start "Start the Learn Café till: it works, but it's dictionaries and loose functions"
tags lesson-1-start

snapshot 02-reading-notes "Write down where the dictionaries make change risky"
tags lesson-1-done lesson-2-start

snapshot 03-menu-item-class "Make each menu item a MenuItem object instead of a dictionary"
tags lesson-2-done lesson-3-start

snapshot 04-order-methods "Move the order functions onto an Order class as methods"
tags lesson-3-done lesson-4-start

snapshot 05-encapsulation "Guard prices and quantities, and keep the order's lines private"
tags lesson-4-done lesson-5-start

snapshot 06-inheritance "Split MenuItem into Drink and Food subclasses with their own prices"
tags lesson-5-done lesson-6-start

snapshot 07-polymorphism "Let each item give its own label and VAT, instead of checking its type

The receipt and the VAT no longer ask what type each item is. A gift card
is its own class, and isn't a MenuItem at all."
tags lesson-6-done lesson-7-start

snapshot 08-abstraction "Add a Sellable Protocol and a PaymentMethod abstract base class, checked by mypy"
tags lesson-7-done

# Lesson 8 starts after someone added oat milk and extra shots the hard way: a subclass for each mix.
snapshot 09-drink-options "Add oat milk and extra shots to lattes and cappuccinos"
tags lesson-8-start

snapshot 10-composition "Give a drink a milk and extras, instead of a subclass for each mix

Eight classes become two small ones, Milk and Extra. Any drink can now have
any milk and any extras: latte+oat+shot, tea+soya+syrup."
tags lesson-8-done lesson-9-start

snapshot 11-dataclasses "Make menu items frozen dataclasses, and list the menu cheapest first"
tags lesson-9-done

# Lesson 10 starts after an eager teammate wrapped two helper functions in classes.
snapshot 12-classes-everywhere "Wrap price formatting and the receipt in classes"
tags lesson-10-start

snapshot 13-review "Turn PriceFormatter and ReceiptPrinter back into functions

Each was one method with getters and setters nobody called. REVIEW.md says
which of the till's classes earn their keep, and why."
tags lesson-10-done

cat <<EOF
✓ Created the practice repository in $TARGET

  main              the till after every Lesson (the same commit as lesson-10-done)
  lesson-N-start    where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done     how Lesson N ends (N = 1 to 10)

  Next: cd $TARGET, then set up Python with the steps in README.md
EOF
