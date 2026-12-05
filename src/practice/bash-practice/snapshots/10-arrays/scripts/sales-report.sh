#!/usr/bin/env bash
# The café's end-of-day sales report for one till export.
# Usage: scripts/sales-report.sh [-d DAY] [-n TOP] [-q] [FILE]   (scripts/sales-report.sh -h for help)
# Needs Bash 4 or newer: it uses mapfile and an associative array.
set -euo pipefail

usage() {
  cat <<'EOF_USAGE'
Usage: scripts/sales-report.sh [-d DAY] [-n TOP] [-q] [FILE]
Reports on till/DAY.csv, or on FILE, or on standard input if FILE is -.
  -d DAY   the day to report on (default 2026-12-05)
  -n TOP   how many best sellers to list (default 3)
  -q       quiet: print only the takings
  -h       show this help
EOF_USAGE
}

# money PENCE: prints an amount in pence as pounds, e.g. money 13500 prints 135.00
money() {
  local pence="$1"
  printf '%d.%02d\n' $((pence / 100)) $((pence % 100))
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
    file=/dev/stdin # GNU tail reads standard input for -, but macOS's tail looks for a file called -
    label="standard input"
  elif [[ ! -f $file ]]; then
    echo "sales-report: no till export at $file" >&2
    exit 1
  fi

  # Every order, one line each, into an indexed array (the header line is left out).
  local -a rows
  mapfile -t rows < <(tail -n +2 -- "$file")
  local orders=${#rows[@]}
  if [[ $orders -eq 0 ]]; then
    echo "sales-report: no orders in $label" >&2
    exit 1
  fi

  # Walk through the orders once, adding up the takings and counting by item and by payment.
  local -A by_item=() by_payment=()
  local row item qty price payment pence=0
  for row in "${rows[@]}"; do
    # Split the line at its commas. The time isn't needed here, so it goes into _, a throwaway name.
    IFS=, read -r _ item qty price payment <<<"$row"
    # 3.20 without its dot is 320: the price in pence. 10# reads it as a decimal number even if it starts with 0.
    pence=$((pence + qty * 10#${price/./}))
    by_item[$item]=$((${by_item[$item]:-0} + 1))
    by_payment[$payment]=$((${by_payment[$payment]:-0} + 1))
  done

  if [[ $quiet -eq 1 ]]; then
    money "$pence"
    exit 0
  fi

  # The TOP items, most orders first (ties in A to Z order).
  local -a best=()
  mapfile -t best < <(
    for item in "${!by_item[@]}"; do
      printf '%s\t%s\n' "${by_item[$item]}" "$item"
    done | sort -t $'\t' -k1,1nr -k2,2 | head -n "$top"
  )

  cat <<EOF_REPORT
Sales report for $label ($(busyness "$orders"))
Orders:  $orders
Takings: $(money "$pence")
Average: $(money $((pence / orders)))
First order at ${rows[0]%%,*}, last at ${rows[-1]%%,*}
Best sellers:
EOF_REPORT
  local line
  for line in "${best[@]}"; do
    echo "  ${line#*$'\t'} (${line%%$'\t'*})"
  done
  echo "Paid by:"
  for payment in card cash; do
    echo "  $payment: ${by_payment[$payment]:-0}"
  done
}

main "$@"
