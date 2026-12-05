#!/usr/bin/env bash
# Creates the Practice Repository used by the Networking for Developers Course (PRD §10.23): the Learn Café's
# own small network in Docker Compose (an nginx reverse proxy in front of menu and orders services, a stock room
# on an internal network, its own DNS server, a self-signed certificate and a toolbox of debugging tools),
# with a tag for each Lesson's starting point.
#
#   bash src/practice/networking-practice/setup.sh                    creates ./learn-networking-practice
#   bash src/practice/networking-practice/setup.sh ~/somewhere        creates it somewhere else
#   bash src/practice/networking-practice/setup.sh --force DIR        replaces DIR if it already exists
#   bash src/practice/networking-practice/setup.sh --force --lesson 7 a fresh copy at Lesson 7's starting point, started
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
TARGET="${TARGET:-learn-networking-practice}"
SNAPSHOTS="$(cd "$(dirname "$0")" && pwd)/snapshots"
# The café's containers are named after this (learn-cafe-proxy-1 and so on). Tests choose another.
PROJECT="${COMPOSE_PROJECT_NAME:-learn-cafe}"

case "$LESSON" in
  "" | [1-9] | 10) ;;
  *)
    echo "--lesson needs a Lesson number from 1 to 10 (you gave '$LESSON')." >&2
    exit 2
    ;;
esac

have_docker() { command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; }
# Stops a café that's already running, so its folder can be replaced and its ports and addresses reused.
stop_cafe() {
  if have_docker; then
    docker compose --project-name "$PROJECT" down --remove-orphans >/dev/null 2>&1 || true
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
  TICK=$((TICK + 1))
  when="2026-12-03T09:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }

# ---- main: the café's network, one commit per Lesson that changes it ------------------------------
snapshot 01-cafe "Start the Learn Café's network: a proxy, menu, orders, stock, DNS and a toolbox"
tags lesson-1-start lesson-2-start lesson-3-start lesson-4-start lesson-5-start lesson-6-start lesson-7-start
snapshot 02-orders-route "Route /orders/ through the proxy to the orders service"
tags lesson-7-done lesson-8-start
snapshot 03-least-conn "Share the menu by least connections, with a passive health check"
tags lesson-8-done lesson-9-start
snapshot 04-staff-only-stock "Let staff (the toolbox) see the stock room through the proxy"
tags lesson-9-done
snapshot 05-tidy-proxy "Tidy the proxy config: one line per service"
tags lesson-10-start
snapshot 06-fix-orders-route "Send /orders/ to port 8002, where orders really listens"
tags lesson-10-done

if [ -z "$LESSON" ]; then
  cat <<EOF
✓ Created the practice repository in $TARGET

  main              the café after every Lesson
  lesson-N-start    where Lesson N starts (N = 1 to 10)
  lesson-N-done     how Lessons 7 to 10 end

  Next: cd $TARGET && docker compose up --detach --wait
  Or start any Lesson in one step:  bash $0 --force --lesson N
EOF
  exit 0
fi

git switch --quiet --detach "lesson-$LESSON-start"
if ! have_docker; then
  echo "✓ Created $TARGET at lesson-$LESSON-start, but Docker with Compose isn't installed, so the café isn't running." >&2
  echo "  Install Docker, then: cd $TARGET && docker compose up --detach --wait" >&2
  exit 1
fi
stop_cafe
echo "Starting the café at lesson-$LESSON-start (the first time, Docker downloads a few hundred MB of images)…"
docker compose --progress quiet --project-name "$PROJECT" up --detach --wait
cat <<EOF
✓ Created the practice repository in $TARGET at lesson-$LESSON-start, and started the café

  Next: cd $TARGET
        curl http://localhost:8080/menu/
        docker compose exec toolbox bash      (the debugging tools, inside the café)
EOF
