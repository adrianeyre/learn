#!/usr/bin/env bash
# Creates the Practice Repository used by the Databases & Data Modelling Course (PRD §10.28): the Learn Café's
# customers, menu, orders and stock in SQLite, through Python's built-in sqlite3 module, with raw SQL and numbered
# .sql migrations, and a tag where every Lesson starts and ends, so Lessons can be taken in any order.
#
#   bash src/practice/db-practice/setup.sh                 creates ./learn-db-practice
#   bash src/practice/db-practice/setup.sh ~/somewhere     creates it somewhere else
#   bash src/practice/db-practice/setup.sh --force DIR     replaces DIR if it already exists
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
TARGET="${TARGET:-learn-db-practice}"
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
  when="2026-04-27T09:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }

# ---- main: the café's database, one idea added by each Lesson ------------------------------------------------
# Lesson 1 changes no code: it compares the old orders file with the database, then asks the database a question.
snapshot 01-start "Start the café's database: customers, menu items, orders, order lines and stock"
tags lesson-1-start lesson-2-start

# Lesson 2: SQLite only checks foreign keys when each connection asks it to.
snapshot 02-foreign-keys "Turn on foreign keys, so an order can't point at a customer who doesn't exist"
tags lesson-2-done lesson-3-start

# Lesson 3: a many-to-many relationship becomes a join table, and the model is drawn as an ER diagram.
snapshot 03-allergens "Add allergens with a join table, and draw the café's data model"
tags lesson-3-done lesson-4-start

# Lesson 4: SELECT, WHERE, ORDER BY, GROUP BY and JOINs answer the café's questions.
snapshot 04-reports "Answer the café's questions with SQL: best-selling drink, takings, orders per customer"
tags lesson-4-done lesson-5-start

# Lesson 5: the old spreadsheet, one wide table, split into tidy tables.
snapshot 05-normalise "Normalise the old orders spreadsheet into the café's tables"
tags lesson-5-done lesson-6-start

# Lesson 6: a composite index, so a customer's orders are found without scanning every order.
snapshot 06-indexes "Index orders by customer and time, so a customer's orders are found at once"
tags lesson-6-done lesson-7-start

# Lesson 7: placing an order is all or nothing.
snapshot 07-transactions "Place each order in one transaction, so a failure leaves no half-done order"
tags lesson-7-done lesson-8-start

# Lesson 8: two tills, one stock count: an atomic UPDATE, so no sale is lost.
snapshot 08-lost-updates "Sell with one atomic UPDATE, so a sale at the other till is never lost"
tags lesson-8-done lesson-9-start

# Lesson 9: a new numbered migration, run by the tiny runner.
snapshot 09-migrations "Add loyalty points to customers with migration 004"
tags lesson-9-done lesson-10-start

# Lesson 10: the same orders as JSON documents, and a key-value store.
snapshot 10-documents "Keep orders as JSON documents too, and baskets in a key-value store"
tags lesson-10-done

cat <<MSG
✓ Created the practice repository in $TARGET

  main               the café with every Lesson done (the same commit as lesson-10-done)
  lesson-N-start     where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done      how Lesson N ends (N = 2 to 10; Lesson 1 changes no code)

  Next: cd $TARGET, then set up Python and build the database with the steps in README.md
MSG
