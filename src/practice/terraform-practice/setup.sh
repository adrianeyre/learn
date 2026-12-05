#!/usr/bin/env bash
# Creates the Practice Repository used by the Terraform Course (PRD §10.32): the Learn Café's containers,
# network and volume written in Terraform with the Docker provider, so everything runs on your own computer for
# free, plus an aws/ folder for the Cloud Lesson. There's a tag for each Lesson's starting point.
#
#   bash src/practice/terraform-practice/setup.sh                     creates ./learn-terraform-practice
#   bash src/practice/terraform-practice/setup.sh ~/somewhere         creates it somewhere else
#   bash src/practice/terraform-practice/setup.sh --force DIR         replaces DIR, and removes the café's containers first
#   bash src/practice/terraform-practice/setup.sh --force --lesson 9  a fresh copy at Lesson 9's starting point
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer, and Docker and Terraform 1.17 or newer to
# run the café. It never touches your global Git settings: they are set inside the practice repository only.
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
TARGET="${TARGET:-learn-terraform-practice}"
SNAPSHOTS="$(cd "$(dirname "$0")" && pwd)/snapshots"

case "$LESSON" in
  "" | [1-9] | 1[01]) ;;
  *)
    echo "--lesson needs a Lesson number from 1 to 11 (you gave '$LESSON')." >&2
    exit 2
    ;;
esac

have_docker() { command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; }
# Removes every container, network and volume the café's Lessons make (their names all start with "cafe-"),
# including the state database, so a fresh copy starts from nothing. The state in them is lost, which is the point.
remove_cafe() {
  have_docker || return 0
  local ids
  ids="$(docker ps --all --quiet --filter 'name=^cafe-')"
  [ -n "$ids" ] && docker rm --force --volumes $ids >/dev/null
  ids="$(docker network ls --quiet --filter 'name=^cafe-')"
  [ -n "$ids" ] && docker network rm $ids >/dev/null
  ids="$(docker volume ls --quiet --filter 'name=^cafe-')"
  [ -n "$ids" ] && docker volume rm $ids >/dev/null
  return 0
}

if [ -e "$TARGET" ]; then
  if [ "$FORCE" = 1 ]; then
    remove_cafe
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
# snapshot DIR MESSAGE — lays the files in snapshots/DIR over the working tree, deletes the paths listed
# in DIR/_remove.txt, and commits the result.
snapshot() {
  local when path
  cp -R "$SNAPSHOTS/$1/." .
  if [ -f _remove.txt ]; then
    while IFS= read -r path; do
      [ -n "$path" ] && git rm --quiet -- "$path"
    done <_remove.txt
    rm _remove.txt
  fi
  TICK=$((TICK + 1))
  when="2026-12-03T10:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }

# ---- main: the café, one commit per Lesson that changes it ------------------------------------------
snapshot 01-start "Start the Learn Café's menu page: a shell script, and the same thing in Terraform"
tags lesson-1-start lesson-2-start
snapshot 02-lock-file "Record the Docker provider's version and checksums in the lock file"
tags lesson-2-done
snapshot 03-orders "Add the orders store: a Redis container on its own network, with a volume"
tags lesson-3-start
snapshot 04-formatted "Format orders.tf with terraform fmt"
tags lesson-3-done lesson-4-start
# A side branch for Lesson 3: renaming the orders volume looks harmless, but its plan replaces the volume.
git switch --quiet --create risky-rename
snapshot branch-risky-rename "Rename the orders volume to cafe-orders-store"
tags lesson-3-risky
git switch --quiet main
snapshot 05-variables "Take the café's name, port and menu from variables; add outputs and locals"
tags lesson-4-done lesson-5-start
snapshot 06-data-deps "Read the nginx image's digest with a data source; start orders before the menu"
tags lesson-5-done lesson-6-start
snapshot 07-modules "Serve the menu and specials pages with our own cafe-site module and a registry module"
tags lesson-6-done
snapshot 08-orders-password "Protect the orders store with a password, and add the state database"
tags lesson-7-start
snapshot 09-remote-state "Keep the state in PostgreSQL, and the orders password out of it"
tags lesson-7-done
snapshot 10-aws "Add the café's AWS resources: an S3 bucket for the menu and a DynamoDB table"
tags lesson-8-start lesson-8-done lesson-9-start
snapshot 11-workspaces "Name things after the workspace, and add dev and prod folders"
tags lesson-9-done
snapshot 12-weekend-menu "Add an iced latte to the weekend menu"
tags lesson-10-start
snapshot 13-ci "Check every pull request and apply on merge with GitHub Actions"
tags lesson-10-done
snapshot 14-till "Add till.sh: the till, as someone made it by hand"
tags lesson-11-start
snapshot 15-import "Import the hand-made till with an import block"
tags lesson-11-import
snapshot 16-refactored "Rename module specials to specials_board, with a moved block"
tags lesson-11-done
git branch --quiet --delete --force risky-rename

# The orders store's password (Lesson 7) is yours alone: made here, kept in secrets/, which Git ignores.
mkdir -p secrets
password="$(LC_ALL=C tr -dc 'a-z0-9' </dev/urandom | head -c 20 || true)"
printf 'requirepass %s\n' "$password" >secrets/orders.conf

if [ -z "$LESSON" ]; then
  cat <<EOF
✓ Created the practice repository in $TARGET

  main               the café after every Lesson (the same commit as lesson-11-done)
  lesson-N-start     where Lesson N starts (N = 1 to 11): git switch --create lesson-N lesson-N-start
  lesson-N-done      how Lesson N ends (N = 2 to 11)
  lesson-3-risky     a harmless-looking rename whose plan replaces the orders volume
  lesson-11-import   the hand-made till, about to be imported

  Next: cd $TARGET, then terraform init
EOF
  exit 0
fi

git switch --quiet --detach "lesson-$LESSON-start"
# From Lesson 8 on, the state lives in the state database (Lesson 7), so start it.
if [ "$LESSON" -ge 8 ]; then
  if ! have_docker; then
    echo "✓ Created $TARGET at lesson-$LESSON-start, but Docker isn't running, so the state database isn't either." >&2
    echo "  Start Docker, then: cd $TARGET && docker compose --file state-db/compose.yaml up --detach --wait" >&2
    exit 1
  fi
  docker compose --file state-db/compose.yaml --progress quiet up --detach --wait
fi
cat <<EOF
✓ Created the practice repository in $TARGET at lesson-$LESSON-start

  Next: cd $TARGET, then terraform init
EOF
