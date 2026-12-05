#!/usr/bin/env bash
# Backs up the menus into backups/menus-DATE.tar.gz, ready for the nightly jobs.
# Usage: scripts/backup-menus.sh
set -euo pipefail

backup_dir="backups"
archive="$backup_dir/menus-$(date +%F).tar.gz"

# die MESSAGE: prints MESSAGE on standard error and stops the script with exit code 1
die() {
  echo "backup-menus: $*" >&2
  exit 1
}

[[ -d menus ]] || die "no menus folder here; run me from the learn-bash-practice folder"

# A fresh, private folder for this run only, removed however the script ends.
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

mkdir -p "$backup_dir"
cp -- menus/* "$work/"
tar -czf "$archive" -C "$work" .
echo "Backed up $(find "$work" -type f | wc -l | tr -d ' ') menu files to $archive"
