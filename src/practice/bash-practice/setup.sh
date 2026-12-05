#!/usr/bin/env bash
# Creates the Practice Repository used by the Bash Scripting Course (PRD §10.43): the Learn Café's scripts folder,
# with the till's daily CSV exports, the stockroom levels and the menus, and the scripts the Lessons build: a daily
# sales report, a stock check, a menu backup, a front end with options, bats tests and the nightly cron job. There's a
# tag for each Lesson's start and end.
#
#   bash src/practice/bash-practice/setup.sh                     creates ./learn-bash-practice
#   bash src/practice/bash-practice/setup.sh ~/somewhere         creates it somewhere else
#   bash src/practice/bash-practice/setup.sh --force DIR         replaces DIR if it already exists
#   bash src/practice/bash-practice/setup.sh --force --lesson 7  a fresh copy at Lesson 7's starting point
#
# Works on macOS, Linux and Windows (in WSL). Needs Bash 5 and Git 2.28 or newer. macOS comes with Bash 3.2, so on a
# Mac run `brew install bash` first (Lesson 1 shows how). It never touches your global Git settings.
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
TARGET="${TARGET:-learn-bash-practice}"
SNAPSHOTS="$(cd "$(dirname "$0")" && pwd)/snapshots"

case "$LESSON" in
  "" | [1-9] | 10) ;;
  *)
    echo "--lesson needs a Lesson number from 1 to 10 (you gave '$LESSON')." >&2
    exit 2
    ;;
esac

# The Lessons' scripts use Bash 4 and 5 features (mapfile, associative arrays, ${var,,}), so check before anything.
if [ "${BASH_VERSINFO[0]}" -lt 5 ]; then
  echo "Bash 5 or newer is needed (this is Bash $BASH_VERSION)." >&2
  echo "On a Mac: brew install bash, open a new terminal, then run this again. Lesson 1 explains." >&2
  exit 1
fi
# Git 2.28+ is needed for `git init --initial-branch`.
version="$(git --version | sed 's/[^0-9.]*\([0-9][0-9]*\)\.\([0-9][0-9]*\).*/\1 \2/')"
read -r major minor <<<"$version"
if [ "${major:-0}" -lt 2 ] || { [ "${major:-0}" -eq 2 ] && [ "${minor:-0}" -lt 28 ]; }; then
  echo "Git 2.28 or newer is needed (you have $(git --version))." >&2
  exit 1
fi

if [ -e "$TARGET" ]; then
  if [ "$FORCE" = 1 ]; then
    rm -rf "$TARGET"
  else
    echo "$TARGET already exists. Use --force to replace it, or choose another folder." >&2
    exit 1
  fi
fi

umask 022
git init --quiet --initial-branch=main "$TARGET"
cd "$TARGET"

# Settings for this repo only, so the history is the same on every computer.
git config user.name "Learn Practice"
git config user.email "practice@learn.invalid"
git config commit.gpgsign false
git config tag.gpgsign false
git config core.autocrlf false
git config core.fileMode true
git config core.hooksPath .git/no-hooks
git config advice.detachedHead false

# Every commit gets a fixed date, a minute apart, so commit ids are identical everywhere.
TICK=0
# snapshot DIR MESSAGE — lays the files in snapshots/DIR over the working tree, deletes the paths listed in
# DIR/_remove.txt, makes every script executable, and commits the result.
snapshot() {
  local when path
  cp -R "$SNAPSHOTS/$1/." .
  if [ -f _remove.txt ]; then
    while IFS= read -r path; do
      [ -n "$path" ] && git rm --quiet -- "$path"
    done <_remove.txt
    rm _remove.txt
  fi
  find . -path ./.git -prune -o -type f -name '*.sh' -exec chmod 755 {} + -o -type f -exec chmod 644 {} +
  TICK=$((TICK + 1))
  when="2026-12-05T18:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }

# ---- main: the café's scripts, one commit per Lesson that changes them --------------------------------------
snapshot 01-start "Add the till's exports for the week, the stock levels, the menus and the end-of-day notes"
tags lesson-1-start
snapshot 02-first-script "Save the end-of-day commands as scripts/sales-report.sh"
tags lesson-1-done lesson-2-start
snapshot 03-variables "Report on any day, with variables and arithmetic"
tags lesson-2-done lesson-3-start
snapshot 04-conditions "Stop if there's no export, say how busy the day was, and add price.sh and stock-check.sh"
tags lesson-3-done lesson-4-start
snapshot 05-loops "Check all the stock in a loop, add week.sh, and list best sellers and payments"
tags lesson-4-done lesson-5-start
snapshot 06-functions "Split the sales report into small functions"
tags lesson-5-done lesson-6-start
snapshot 07-options "Give the sales report options, a FILE or standard input, and add cafe.sh"
tags lesson-6-done
snapshot 08-backup-before "Add a quick menu backup script"
tags lesson-7-start
snapshot 09-safe "Make every script fail safely, and fix the menu backup"
tags lesson-7-done lesson-8-start
snapshot 10-arrays "Read the till export into arrays, and print the report with a here-doc"
tags lesson-8-done
snapshot 11-hasty "Add --low to the stock check, in a hurry"
tags lesson-9-start
snapshot 12-lint-tests "Fix shellcheck's warnings, and add bats tests and scripts/check.sh"
tags lesson-9-done
snapshot 13-nightly "Add the nightly jobs and their crontab"
tags lesson-10-start
snapshot 14-cron "Make the nightly jobs work under cron, with a log and a lock"
tags lesson-10-done

if [ -z "$LESSON" ]; then
  cat <<EOF
✓ Created the practice repository in $TARGET

  main               the café's scripts after every Lesson (the same commit as lesson-10-done)
  lesson-N-start     where Lesson N starts (N = 1 to 10): git switch --detach lesson-N-start
  lesson-N-done      how Lesson N ends

  Next: cd $TARGET
EOF
  exit 0
fi

git switch --quiet --detach "lesson-$LESSON-start"
cat <<EOF
✓ Created the practice repository in $TARGET at lesson-$LESSON-start

  Next: cd $TARGET
EOF
