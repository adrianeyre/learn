#!/usr/bin/env bash
# Creates the Practice Repository used by the SQL & PostgreSQL Course (PRD §10.31): the Learn Café's database,
# PostgreSQL in Docker Compose seeded with the café's suppliers, stock, menu, customers, orders and order lines,
# with a reset script that puts it back as any Lesson starts.
#
#   bash src/practice/sql-practice/setup.sh                    creates ./learn-sql-practice
#   bash src/practice/sql-practice/setup.sh ~/somewhere        creates it somewhere else
#   bash src/practice/sql-practice/setup.sh --force DIR        replaces DIR if it already exists, and throws its database away
#   bash src/practice/sql-practice/setup.sh --force --lesson 4 a fresh copy at Lesson 4's starting point, with the database running
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer, and Docker with Compose to run the database.
# It never touches your global Git settings: they are set inside the practice repository only.
set -euo pipefail

FORCE=0
LESSON=""
TARGET=""
while [ $# -gt 0 ]; do
  case "$1" in
    -f | --force) FORCE=1 ;;
    -l | --lesson)
      LESSON="${2:-}"
      shift
      ;;
    --lesson=*) LESSON="${1#--lesson=}" ;;
    -h | --help)
      sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    -*)
      echo "Unknown option: $1 (try --help)" >&2
      exit 2
      ;;
    *) TARGET="$1" ;;
  esac
  shift
done
TARGET="${TARGET:-learn-sql-practice}"
SNAPSHOTS="$(cd "$(dirname "$0")" && pwd)/snapshots"
# The containers are named after this (learn-sql-db-1). Tests choose another.
PROJECT="${COMPOSE_PROJECT_NAME:-learn-sql}"

case "$LESSON" in
  "" | [1-9] | 10 | 11) ;;
  *)
    echo "--lesson needs a Lesson number from 1 to 11 (you gave '$LESSON')." >&2
    exit 2
    ;;
esac

have_docker() { command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; }
# Stops a café database that's already running and throws its data away, so a fresh copy starts fresh.
stop_cafe() {
  if have_docker; then
    docker compose --project-name "$PROJECT" down --volumes --remove-orphans >/dev/null 2>&1 || true
  fi
}

if [ -e "$TARGET" ]; then
  if [ "$FORCE" = 1 ]; then
    stop_cafe
    rm -rf "$TARGET"
  else
    echo "$TARGET already exists. Use --force to replace it, or choose another folder." >&2
    exit 1
  fi
fi

# Git 2.28+ is needed for `git init --initial-branch`.
version="$(git --version | sed 's/[^0-9.]*\([0-9][0-9]*\)\.\([0-9][0-9]*\).*/\1 \2/')"
read -r major minor <<<"$version"
if [ "${major:-0}" -lt 2 ] || { [ "${major:-0}" -eq 2 ] && [ "${minor:-0}" -lt 28 ]; }; then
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

# One commit with a fixed date, so its id is identical everywhere.
cp -R "$SNAPSHOTS/01-cafe/." .
chmod +x reset.sh db/initdb.sh
git add --all
GIT_AUTHOR_DATE="2026-12-03T09:01:00+00:00" GIT_COMMITTER_DATE="2026-12-03T09:01:00+00:00" \
  git commit --quiet --message "Start the Learn Café's database: suppliers, stock, menu, customers and orders"
# Every Lesson starts from the same files: reset.sh puts the database back as each one starts.
for n in 1 2 3 4 5 6 7 8 9 10 11; do git tag "lesson-$n-start"; done

if [ -z "$LESSON" ]; then
  cat <<EOF
✓ Created the practice repository in $TARGET

  Next: cd $TARGET
        docker compose up --detach --wait     (the first start builds the café's database)
        docker compose exec db psql           (type \q to leave)
  Start any Lesson afresh:  ./reset.sh --lesson N
EOF
  exit 0
fi

git switch --quiet --detach "lesson-$LESSON-start"
if ! have_docker; then
  echo "✓ Created $TARGET at lesson-$LESSON-start, but Docker with Compose isn't installed, so the database isn't running." >&2
  echo "  Install Docker, then: cd $TARGET && ./reset.sh --lesson $LESSON" >&2
  exit 1
fi
stop_cafe
echo "Starting the café's database for Lesson $LESSON (the first time, Docker downloads about 175 MB)…"
COMPOSE_PROJECT_NAME="$PROJECT" ./reset.sh --lesson "$LESSON" >/dev/null
cat <<EOF
✓ Created the practice repository in $TARGET at lesson-$LESSON-start, and started the café's database

  Next: cd $TARGET
        docker compose exec db psql           (type \q to leave)
EOF
