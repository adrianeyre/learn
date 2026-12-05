#!/usr/bin/env bash
# The café's nightly jobs: check the scripts, write a report on the latest till export, and back up the menus.
# Usage: scripts/nightly.sh   (from any folder: cron runs it from your home folder)
# Everything it prints goes to logs/nightly.log, and a second copy won't start while one is still running.
set -euo pipefail

# cron gives a script a tiny PATH (/usr/bin:/bin), so say where the tools are: ~/.local/bin is where
# tools/install.sh puts shellcheck and bats, and /opt/homebrew/bin is Homebrew on a Mac.
PATH="$HOME/.local/bin:/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin"

# cron starts in your home folder, so go to the practice folder first: the one above this script's.
cd "$(dirname "$0")/.."

# From here on, send everything (output and errors) to the end of the log, with the time on each run.
mkdir -p logs reports
exec >>logs/nightly.log 2>&1
echo "== $(date '+%F %T') nightly run starting"

# Hold a lock while the jobs run: flock -n gives up at once if another run already holds it.
if ! command -v flock >/dev/null; then
  echo "flock is needed to stop two runs overlapping (on a Mac: brew install flock)"
  exit 1
fi
exec 9>logs/nightly.lock
if ! flock -n 9; then
  echo "Another nightly run is still going, so this one is stopping"
  exit 1
fi

scripts/check.sh >/dev/null

exports=(till/*.csv)
latest="${exports[-1]}"
day="$(basename "$latest" .csv)"
scripts/sales-report.sh "$latest" >"reports/$day.txt"
echo "Wrote reports/$day.txt"

scripts/backup-menus.sh
echo "== $(date '+%F %T') nightly run finished"
