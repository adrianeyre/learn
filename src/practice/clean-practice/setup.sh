#!/usr/bin/env bash
# Creates the Practice Repository used by the Clean Code Course (PRD §10.30): the Learn Café's receipts and
# loyalty cards in Python, working and tested but hard to read, made clearer one Lesson at a time.
#
#   bash src/practice/clean-practice/setup.sh                 creates ./learn-clean-practice
#   bash src/practice/clean-practice/setup.sh ~/somewhere     creates it somewhere else
#   bash src/practice/clean-practice/setup.sh --force DIR     replaces DIR if it already exists
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer; the café needs Python 3.12 or newer,
# and pytest, ruff and mypy (see requirements.txt in the new repository). It never touches your global Git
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
TARGET="${TARGET:-learn-clean-practice}"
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

# ---- main: the café, a little easier to read after every Lesson -----------------------------
snapshot 01-start "Start the Learn Café receipts and loyalty cards: they work, but they're hard to read"
tags lesson-1-start

snapshot 02-reading-notes "Write down what slowed me down reading calc"
tags lesson-1-done lesson-2-start

snapshot 03-names "Rename cryptic names so they say what they hold and do"
tags lesson-2-done lesson-3-start

snapshot 04-small-functions "Split make_receipt into small functions, and stop it adding stamps"
tags lesson-3-done lesson-4-start

snapshot 05-comments "Replace comments that repeat or mislead, and add docstrings"
tags lesson-4-done lesson-5-start

snapshot 06-formatting "Format with ruff format, and fix what ruff check finds"
tags lesson-5-done lesson-6-start

snapshot 07-type-hints "Add type hints, and check them with mypy"
tags lesson-6-hints

snapshot 08-unknown-card "Stop an unknown loyalty card crashing the till

mypy found it: find_card returns None for a card it doesn't know, and
add_stamps was given that None. Now the till says there's no such card."
tags lesson-6-done lesson-7-start

snapshot 09-errors "Raise clear errors for unknown items, discount codes and quantities"
tags lesson-7-done lesson-8-start

snapshot 10-smells "Fix smells: a long function, magic numbers, nesting, a flag and duplication"
tags lesson-8-done lesson-9-start

snapshot 11-simple "Remove code nobody uses, and keep the list of drinks in one place"
tags lesson-9-done lesson-10-start

# Lesson 10: the same gift receipt as one big commit, and as three small ones.
branch one-big-commit branch-one-big-commit "Updates"

snapshot 12-item-label "Move the item label into its own function

The gift receipt in the next commit needs the same label without a price.
Nothing on the receipt changes."
snapshot 13-gift-receipt "Add gift receipts, which list the items without prices

Customers buying a present asked for a receipt they can put in the bag."
snapshot 14-gift-option "Print a gift receipt with python -m cafe --gift"
tags lesson-10-done

cat <<EOF
✓ Created the practice repository in $TARGET

  main              the café after every Lesson (the same commit as lesson-10-done)
  lesson-N-start    where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done     how Lesson N ends (N = 1 to 10)
  lesson-6-hints    type hints added, with the mistake mypy finds still in the code
  one-big-commit    Lesson 10's gift receipt as one big commit, to compare with main's three small ones

  Next: cd $TARGET, then set up Python with the steps in README.md
EOF
