#!/usr/bin/env bash
# One command for all the café's scripts.
# Usage: scripts/cafe.sh COMMAND [ARGUMENTS...]   e.g. scripts/cafe.sh report -d 2026-12-04
set -euo pipefail

usage() {
  echo "Usage: scripts/cafe.sh COMMAND [ARGUMENTS...]"
  echo "Commands:"
  echo "  report   the sales report (scripts/sales-report.sh)"
  echo "  stock    the stock check (scripts/stock-check.sh)"
  echo "  price    a price from the menu (scripts/price.sh)"
  echo "  week     orders for each day (scripts/week.sh)"
}

if [[ $# -eq 0 ]]; then
  usage >&2
  exit 2
fi

command="$1"
shift
here="$(dirname "$0")"

case "$command" in
  report) "$here/sales-report.sh" "$@" ;;
  stock) "$here/stock-check.sh" "$@" ;;
  price) "$here/price.sh" "$@" ;;
  week) "$here/week.sh" "$@" ;;
  -h | --help | help) usage ;;
  *)
    echo "cafe: unknown command '$command'" >&2
    usage >&2
    exit 2
    ;;
esac
