#!/usr/bin/env bash
# Creates the Practice Repository used by the Functional Programming Concepts Course (PRD §10.34): the Learn
# Café's daily sales report in Python, imperative and full of mutation and hidden I/O, reshaped one Lesson at a
# time into a pure functional core with a thin imperative shell.
#
#   bash src/practice/fp-practice/setup.sh                 creates ./learn-fp-practice
#   bash src/practice/fp-practice/setup.sh ~/somewhere     creates it somewhere else
#   bash src/practice/fp-practice/setup.sh --force DIR     replaces DIR if it already exists
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer; the café needs Python 3.12 or newer, and
# pytest and hypothesis (see requirements.txt in the new repository). It never touches your global Git settings:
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
TARGET="${TARGET:-learn-fp-practice}"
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

# ---- main: the sales report, a little more functional after every Lesson -----------------------
snapshot 01-start "Start the Learn Café's daily sales report: it works, but it changes shared state and hides its I/O"
tags lesson-1-start

snapshot 02-side-effect-notes "List everything the report does besides returning an answer"
tags lesson-1-done lesson-2-start

snapshot 03-pure-pricing-float "Split the pricing out of price_line into a pure line_price, and test it

The day's totals and the audit log stay in report.py, in record_sale. The
prices are read once and passed in. hypothesis finds that the discounts,
worked out with floats and round, sometimes take off more than they say."
tags lesson-2-property

snapshot 04-pure-pricing "Work out discounts in whole pence, so they never take off more than they say"
tags lesson-2-done lesson-3-start

snapshot 05-immutable "Make each sale a frozen dataclass, and stop changing lists in place

load_sales returns a tuple and no longer shares its default list between
calls, tidy makes a new Sale with dataclasses.replace, and biggest_order
uses sorted, so the report shows the real first sale again."
tags lesson-3-done lesson-4-start

snapshot 06-functions-as-values "Look up each discount code's function in a dict, instead of an if/elif chain"
tags lesson-4-done lesson-5-start

snapshot 07-higher-order "Work out the day's totals with map, filter and reduce, instead of module-level totals"
tags lesson-5-done lesson-6-start

snapshot 08-comprehensions "Build lists and sets with comprehensions, and read sales with a generator"
tags lesson-6-done lesson-7-start

snapshot 09-closures "Make percentage discounts with a closure and with functools.partial"
tags lesson-7-done lesson-8-start

snapshot 10-pipeline "Build the report as a pipeline of small, tested functions"
tags lesson-8-done lesson-9-start

snapshot 11-lazy "Read and summarise the sales lazily, one line at a time, so any size of file fits in memory"
tags lesson-9-done lesson-10-start

snapshot 12-core-and-shell "Move every file, print and clock into a thin shell around a pure core"
tags lesson-10-done

cat <<EOF
✓ Created the practice repository in $TARGET

  main               the report after every Lesson (the same commit as lesson-10-done)
  lesson-N-start     where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done      how Lesson N ends (N = 1 to 10)
  lesson-2-property  the pure line_price, with the rounding mistake hypothesis finds still in it

  Next: cd $TARGET, then set up Python with the steps in README.md
EOF
