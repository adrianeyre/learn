#!/usr/bin/env bash
# Lints every script with shellcheck, then runs the bats tests. Run it before you change a script, and after.
# Usage: scripts/check.sh
set -euo pipefail
cd "$(dirname "$0")/.."

echo "shellcheck:"
shellcheck scripts/*.sh tools/*.sh
echo "  no problems found"
echo "bats:"
bats test
