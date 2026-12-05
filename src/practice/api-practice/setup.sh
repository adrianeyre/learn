#!/usr/bin/env bash
# Creates the Practice Repository used by the API Design Course (PRD §10.24): the Learn Café's ordering API
# in Python with FastAPI, growing from a first draft written in a hurry into a well-designed API, with a tag
# where every Lesson starts and ends.
#
#   bash src/practice/api-practice/setup.sh                 creates ./learn-api-practice
#   bash src/practice/api-practice/setup.sh ~/somewhere     creates it somewhere else
#   bash src/practice/api-practice/setup.sh --force DIR     replaces DIR if it already exists
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer; the café code needs Python 3.12
# or newer, FastAPI and pytest (see requirements.txt in the new repository). It never touches your global Git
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
TARGET="${TARGET:-learn-api-practice}"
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
  when="2026-03-09T09:$(printf '%02d' "$TICK"):00+00:00"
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

# ---- main: the café's API, one Lesson at a time ------------------------------------------------
snapshot 01-start "Start the café's ordering API: a first draft, written in a hurry"
tags lesson-1-start lesson-2-start

# Lesson 2: URLs name resources (nouns), not actions (verbs).
snapshot 02-resources "Give every resource a URL: /menu, /orders and /customers"
tags lesson-2-done lesson-3-start

# Lesson 3: the right method for each action, and the right status code for each answer.
snapshot 03-status-codes "Use the right HTTP methods and status codes"
tags lesson-3-done lesson-4-start

# Lesson 4: request and response models; money in pence, dates in ISO 8601, no internal fields.
snapshot 04-shapes "Give every request and response a consistent shape"
tags lesson-4-done lesson-5-start

# Lesson 5: Problem Details (RFC 9457) for every error.
snapshot 05-problems "Answer every error with Problem Details that say how to fix it"
tags lesson-5-done lesson-6-start

# Lesson 6: a morning's orders, paged with a cursor, filtered and sorted.
snapshot 06-pages "Page through orders with a cursor, and filter and sort them"
tags lesson-6-done lesson-7-start

# Lesson 7: a retried order must be made only once.
snapshot 07-idempotency-red "Red: a retried order with the same Idempotency-Key is made once"
tags lesson-7-red
snapshot 08-idempotency "Make placing an order safe to retry with an Idempotency-Key"
tags lesson-7-done lesson-8-start

# Lesson 8: /v1 (deprecated, with a Sunset date) and /v2 side by side.
snapshot 09-versions "Serve /v1 and /v2 side by side, and deprecate /v1"
tags lesson-8-done lesson-9-start

# Lesson 9: the published OpenAPI contract, and a test that the API keeps it.
snapshot 10-contract "Publish the OpenAPI contract, and test that the API keeps it"
tags lesson-9-done lesson-10-start
branch breaking-change branch-breaking-change "Send money amounts as numbers"

# Lesson 10: the same order as REST, RPC and an event (and GraphQL on paper).
snapshot 11-styles "Place an order in the RPC and event styles too"
tags lesson-10-done

cat <<MSG
✓ Created the practice repository in $TARGET

  main               the café's API after every Lesson (the same commit as lesson-10-done)
  lesson-N-start     where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done      how Lesson N ends (N = 2 to 10)
  lesson-7-red       a test that a retried order is made once, before it passes
  breaking-change    money amounts sent as numbers, which breaks the published contract

  Next: cd $TARGET, then set up Python with the steps in README.md
MSG
