#!/usr/bin/env bash
# The café's nightly jobs: check the scripts, write a report on the latest till export, and back up the menus.
# Usage: scripts/nightly.sh   (from the learn-bash-practice folder)
set -euo pipefail

scripts/check.sh >/dev/null

mkdir -p reports
exports=(till/*.csv)
latest="${exports[-1]}"
day="$(basename "$latest" .csv)"
scripts/sales-report.sh "$latest" >"reports/$day.txt"
echo "Wrote reports/$day.txt"

scripts/backup-menus.sh
echo "Nightly jobs finished"
