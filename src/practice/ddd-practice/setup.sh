#!/usr/bin/env bash
# Creates the Practice Repository used by the Domain-Driven Design Course (PRD §10.12): the Learn Café in
# Python, growing from one tangled till into Ordering, Loyalty and Supplies bounded contexts, with a tag where
# every Lesson starts and ends.
#
#   bash src/practice/ddd-practice/setup.sh                 creates ./learn-ddd-practice
#   bash src/practice/ddd-practice/setup.sh ~/somewhere     creates it somewhere else
#   bash src/practice/ddd-practice/setup.sh --force DIR     replaces DIR if it already exists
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
TARGET="${TARGET:-learn-ddd-practice}"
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

# ---- main: the café, one Lesson at a time -------------------------------------------------------
snapshot 01-mud "Start the café's till"
tags lesson-1-start lesson-2-start

# Lesson 2: write the café's words down, then make the code use them.
snapshot 02-glossary "Write down the café's words, and a test that the code uses them"
tags lesson-2-glossary
snapshot 03-language "Use the café's words in the code"
tags lesson-2-done lesson-3-start

# Lesson 3: split the till into Ordering, Loyalty and Supplies.
snapshot 04-contexts "Split the till into Ordering, Loyalty and Supplies bounded contexts"
tags lesson-3-done lesson-4-start
branch leaky-loyalty branch-leaky-loyalty "Let Loyalty read Ordering's menu"

# Lesson 4: money in floats goes wrong; value objects and entities put it right.
snapshot 05-money-red "Red: an Order adds up to the penny"
tags lesson-4-red
snapshot 06-values "Add Money and Quantity value objects, and Order and LoyaltyCard entities"
tags lesson-4-done lesson-5-start

# Lesson 5: the Order becomes an aggregate that keeps its own rules.
snapshot 07-aggregate "Make the Order an aggregate that keeps its rules"
tags lesson-5-done lesson-6-start

# Lesson 6: a repository keeps Orders; a domain service plans the restocking.
snapshot 08-repositories "Keep Orders in a repository, and plan restocking in a domain service"
tags lesson-6-done lesson-7-start

# Lesson 7: Ordering announces OrderPlaced; Loyalty and Supplies react.
snapshot 09-events "Publish OrderPlaced, and let Loyalty and Supplies react to it"
tags lesson-7-done lesson-8-start

# Lesson 8: ports inside the hexagon, adapters outside it.
snapshot 10-hexagon "Move storage and the command line out to adapters that plug into ports"
tags lesson-8-done
branch json-in-the-domain branch-json-in-the-domain "Save a receipt straight from the Till"

# Lesson 9: SupplyCo's old client, first wired straight in, then kept out by an Anti-Corruption Layer.
snapshot 11-supplyco "Send Purchase Orders to SupplyCo with their TradeLink client"
tags lesson-9-start
snapshot 12-acl "Put an Anti-Corruption Layer between Supplies and SupplyCo"
tags lesson-9-done lesson-10-start

# Lesson 10: where DDD is worth it, and a tea stall where it isn't.
snapshot 13-tea-stall "Add the market tea stall, and say where DDD is worth it"
tags lesson-10-done

cat <<MSG
✓ Created the practice repository in $TARGET

  main                 the café after every Lesson (the same commit as lesson-10-done)
  lesson-N-start       where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done        how Lesson N ends (N = 2 to 10)
  lesson-2-glossary    the café's words written down, before the code uses them
  lesson-4-red         an Order's total in floats, a penny out
  leaky-loyalty        Loyalty reaching into Ordering's menu
  json-in-the-domain   the Till saving receipts to a file itself

  Next: cd $TARGET, then set up Python with the steps in README.md
MSG
