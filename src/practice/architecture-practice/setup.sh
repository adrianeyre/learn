#!/usr/bin/env bash
# Creates the Practice Repository used by the Software Architecture Styles Course (PRD §10.40): one Learn Café
# ordering app in Python that grows from tangled, to layered, to a modular monolith, to a café with a service split
# out by a strangler fig, with a tag where every Lesson starts and ends.
#
#   bash src/practice/architecture-practice/setup.sh                 creates ./learn-architecture-practice
#   bash src/practice/architecture-practice/setup.sh ~/somewhere     creates it somewhere else
#   bash src/practice/architecture-practice/setup.sh --force DIR     replaces DIR if it already exists
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer; the café needs Python 3.12 or newer, plus
# pytest and import-linter (see requirements.txt in the new repository). It never touches your global Git settings:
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
TARGET="${TARGET:-learn-architecture-practice}"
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
      [ -n "$path" ] && git rm --quiet -r -- "$path"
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
snapshot 01-tangled "Start the café's ordering app"
tags lesson-1-start

# Lesson 1: read the tangled app, and write down its main parts and its load-bearing walls.
snapshot 02-notes "Write down the app's main parts, and the decisions that are hard to change"
tags lesson-1-done lesson-2-start

# Lesson 2: measure a menu cache, and rank the qualities that matter to the café.
snapshot 03-qualities "Add a menu cache we can measure, and rank the café's quality attributes"
tags lesson-2-done lesson-3-start

# Lesson 3: the same behaviour, in four layers.
snapshot 04-layered "Arrange the app in presentation, application, domain and data layers"
tags lesson-3-done
branch oat-milk branch-oat-milk "Offer oat milk, for 30p more"
tags lesson-4-start

# Lesson 4: one process serves every route.
snapshot 05-monolith "List every route the one process serves"
tags lesson-4-done lesson-5-start

# Lesson 5: Ordering, Loyalty and Supplies modules, then contracts that keep them apart.
snapshot 06-modules "Split the app into Ordering, Loyalty and Supplies modules with public interfaces"
tags lesson-5-modules
snapshot 07-contracts "Add import-linter contracts that keep the modules apart, and check them in CI"
tags lesson-5-done
branch forbidden-import branch-forbidden-import "Show free drinks on the receipt, read straight from Loyalty's store"
tags lesson-6-start

# Lesson 6: Loyalty becomes a service of its own, behind a router, still sharing the database.
snapshot 08-services "Run Loyalty as a service of its own, behind a router"
tags lesson-6-done lesson-7-start

# Lesson 7: timeouts, retries and idempotent stamps, so a slow or missing Loyalty can't stop an order.
snapshot 09-timeouts "Give calls to Loyalty a timeout and retries, and keep stamps to send later"
tags lesson-7-done lesson-8-start
branch rename-kind branch-rename-kind "Rename the menu's kind column to category"

# Lesson 8: Loyalty moves its tables into a database of its own, with a copy of the menu kept in step by events.
snapshot 10-own-data "Move Loyalty's tables into its own database, kept in step by menu events"
tags lesson-8-done lesson-9-start

# Lesson 9: a strangler fig. The new Stock service runs in shadow, then takes over GET /stock.
snapshot 11-shadow "Run a new Stock service in shadow, fed by order-placed events"
tags lesson-9-shadow
snapshot 12-strangler "Route GET /stock to the new Stock service"
tags lesson-9-done

# Lesson 10: record the decisions, and draw the café at two zoom levels.
snapshot 13-adr-tool "Add a command that starts a new Architecture Decision Record"
tags lesson-10-start
snapshot 14-decisions "Record the decision to split Loyalty out, and draw C4 context and container diagrams"
tags lesson-10-done

cat <<MSG
✓ Created the practice repository in $TARGET

  main               the café after every Lesson (the same commit as lesson-10-done)
  lesson-N-start     where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done      how Lesson N ends (N = 1 to 10)
  lesson-5-modules   the modules, before import-linter's contracts are added
  lesson-9-shadow    the new Stock service running alongside Supplies, before it takes over
  oat-milk           one small feature that touches every layer
  forbidden-import   Ordering reaching into Loyalty's insides, caught by lint-imports
  rename-kind        Ordering renaming a column that Loyalty secretly reads

  Next: cd $TARGET, then set up Python with the steps in README.md
MSG
