#!/usr/bin/env bash
# The café's end-of-day sales report for one till export.
# Usage: scripts/sales-report.sh [-d DAY] [-n TOP] [-q] [FILE]   (scripts/sales-report.sh -h for help)
set -euo pipefail

usage() {
  echo "Usage: scripts/sales-report.sh [-d DAY] [-n TOP] [-q] [FILE]"
  echo "Reports on till/DAY.csv, or on FILE, or on standard input if FILE is -."
  echo "  -d DAY   the day to report on (default 2026-12-05)"
  echo "  -n TOP   how many best sellers to list (default 3)"
  echo "  -q       quiet: print only the takings"
  echo "  -h       show this help"
}

# money PENCE: prints an amount in pence as pounds, e.g. money 13500 prints 135.00
money() {
  local pence="$1"
  printf '%d.%02d\n' $((pence / 100)) $((pence % 100))
}

# The functions below read a till export on standard input.

# count_orders: prints how many orders there are (every line but the header)
count_orders() {
  tail -n +2 | wc -l | tr -d ' '
}

# takings: prints the takings in pence
takings() {
  awk -F, 'NR > 1 { total += $3 * $4 * 100 } END { printf "%.0f\n", total }'
}

# busyness ORDERS: prints busy, steady or quiet
busyness() {
  local orders="$1"
  if [[ $orders -ge 30 ]]; then
    echo "busy"
  elif [[ $orders -ge 20 ]]; then
    echo "steady"
  else
    echo "quiet"
  fi
}

# best_sellers TOP: prints the TOP items ordered most often
best_sellers() {
  local top="$1" count name
  tail -n +2 | cut -d, -f2 | sort | uniq -c | sort -rn | head -n "$top" |
    while read -r count name; do
      echo "  $name ($count)"
    done
}

# payments: prints how many orders were paid by card and by cash
payments() {
  local data method
  data=$(cat)
  for method in card cash; do
    echo "  $method: $(printf '%s\n' "$data" | grep -c ",$method\$")"
  done
}

main() {
  local day="2026-12-05" top=3 quiet=0 opt
  while getopts ":d:n:qh" opt; do
    case "$opt" in
      d) day="$OPTARG" ;;
      n) top="$OPTARG" ;;
      q) quiet=1 ;;
      h)
        usage
        exit 0
        ;;
      :)
        echo "sales-report: -$OPTARG needs a value" >&2
        usage >&2
        exit 2
        ;;
      *)
        echo "sales-report: unknown option -$OPTARG" >&2
        usage >&2
        exit 2
        ;;
    esac
  done
  shift $((OPTIND - 1))

  if [[ $# -gt 1 ]]; then
    echo "sales-report: give one FILE at most (you gave $#)" >&2
    usage >&2
    exit 2
  fi
  case "$top" in
    "" | *[!0-9]*)
      echo "sales-report: -n needs a number, not '$top'" >&2
      exit 2
      ;;
  esac

  local file="${1:-till/$day.csv}" label="${1:-$day}"
  if [[ $file == - ]]; then
    label="standard input"
  elif [[ ! -f $file ]]; then
    echo "sales-report: no till export at $file" >&2
    exit 1
  fi

  # Read the whole export once, so standard input works too: it can only be read once.
  local data orders pence
  data=$(cat -- "$file")
  orders=$(printf '%s\n' "$data" | count_orders)
  pence=$(printf '%s\n' "$data" | takings)

  if [[ $quiet -eq 1 ]]; then
    money "$pence"
    exit 0
  fi
  if [[ $orders -eq 0 ]]; then
    echo "sales-report: no orders in $label" >&2
    exit 1
  fi

  echo "Sales report for $label ($(busyness "$orders"))"
  echo "Orders:  $orders"
  echo "Takings: $(money "$pence")"
  echo "Average: $(money $((pence / orders)))"
  echo "Best sellers:"
  printf '%s\n' "$data" | best_sellers "$top"
  echo "Paid by:"
  printf '%s\n' "$data" | payments
}

main "$@"
