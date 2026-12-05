#!/usr/bin/env bash
# Creates the Practice Repository used by the Redis & Caching Course (PRD §10.35): the Learn Café's slow menu
# service (Python) next to Redis, in Docker Compose, with a tag for each Lesson's starting point.
#
#   bash src/practice/redis-practice/setup.sh                    creates ./learn-redis-practice
#   bash src/practice/redis-practice/setup.sh ~/somewhere        creates it somewhere else
#   bash src/practice/redis-practice/setup.sh --force DIR        replaces DIR if it already exists, and throws Redis's data away
#   bash src/practice/redis-practice/setup.sh --force --lesson 5 a fresh copy at Lesson 5's starting point, with the café running
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer, and Docker with Compose to run the café.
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
TARGET="${TARGET:-learn-redis-practice}"
SNAPSHOTS="$(cd "$(dirname "$0")" && pwd)/snapshots"
# The containers are named after this (learn-redis-redis-1). Tests choose another.
PROJECT="${COMPOSE_PROJECT_NAME:-learn-redis}"

case "$LESSON" in
  "" | [1-9] | 10) ;;
  *)
    echo "--lesson needs a Lesson number from 1 to 10 (you gave '$LESSON')." >&2
    exit 2
    ;;
esac

have_docker() { command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; }
# Stops a café that's already running and throws its Redis data away, so a fresh copy starts fresh.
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

# Every commit gets a fixed date, a minute apart, so commit ids are identical everywhere.
TICK=0
# snapshot DIR MESSAGE — lays the files in snapshots/DIR over the working tree and commits the result.
snapshot() {
  local when
  cp -R "$SNAPSHOTS/$1/." .
  chmod +x reset.sh
  TICK=$((TICK + 1))
  when="2026-12-03T09:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }

# ---- main: the slow café, as every Lesson up to Caching Patterns starts --------------------------------------
snapshot 01-cafe "Start the Learn Café's menu service: slow on purpose, next to Redis"
tags lesson-1-start lesson-2-start lesson-3-start lesson-4-start lesson-5-start
# ---- answers: one commit for each Lesson that changes the café's files ---------------------------------------
git switch --quiet --create answers
snapshot 02-cache-aside "Cache the menu with cache-aside, for 60 seconds"
tags lesson-5-done lesson-6-start
snapshot 03-invalidation "Delete cached copies when a price changes, and stop stampedes with a lock"
tags lesson-6-done lesson-7-start lesson-8-start
snapshot 04-rate-limit "Rate-limit the café's API: 5 requests every 10 seconds for each client"
tags lesson-8-done lesson-9-start
snapshot 05-aof "Turn on AOF, so a crash loses at most a second of changes"
tags lesson-9-done lesson-10-start
git switch --quiet main

if [ -z "$LESSON" ]; then
  cat <<EOF
✓ Created the practice repository in $TARGET

  main              the slow café, as Lessons 1 to 5 start
  answers           the café after every Lesson
  lesson-N-start    where Lesson N starts (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done     how Lessons 5, 6, 8 and 9 end

  Next: cd $TARGET
        docker compose up --detach --wait     (the first start builds the menu service)
        curl http://localhost:${MENU_PORT:-8090}/menu
        docker compose exec redis redis-cli   (type quit to leave)
EOF
  exit 0
fi

git switch --quiet --detach "lesson-$LESSON-start"
if ! have_docker; then
  echo "✓ Created $TARGET at lesson-$LESSON-start, but Docker with Compose isn't installed, so the café isn't running." >&2
  echo "  Install Docker, then: cd $TARGET && ./reset.sh --lesson $LESSON" >&2
  exit 1
fi
stop_cafe
echo "Starting the café for Lesson $LESSON (the first time, Docker downloads Redis and Python, which takes a minute or two)…"
COMPOSE_PROJECT_NAME="$PROJECT" ./reset.sh --lesson "$LESSON" >/dev/null
cat <<EOF
✓ Created the practice repository in $TARGET at lesson-$LESSON-start, and started the café

  Next: cd $TARGET
        curl http://localhost:${MENU_PORT:-8090}/menu
        docker compose exec redis redis-cli   (type quit to leave)
EOF
