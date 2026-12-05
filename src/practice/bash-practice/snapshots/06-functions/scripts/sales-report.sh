#!/usr/bin/env bash
# The café's end-of-day sales report for one day's till export.
# Usage: scripts/sales-report.sh [DAY]   e.g. scripts/sales-report.sh 2026-12-04 (DAY is 2026-12-05 if you leave it out)

# money PENCE: prints an amount in pence as pounds, e.g. money 13500 prints 135.00
money() {
  local pence="$1"
  printf '%d.%02d\n' $((pence / 100)) $((pence % 100))
}

# has_export DAY: succeeds (status 0) if the till has an export for DAY, and fails (status 1) if not
has_export() {
  local day="$1"
  if [[ -f "till/$day.csv" ]]; then
    return 0
  fi
  return 1
}

# count_orders FILE: prints how many orders are in a till export (every line but the header)
count_orders() {
  local file="$1"
  echo $(($(wc -l <"$file") - 1))
}

# takings FILE: prints the day's takings in pence
takings() {
  local file="$1"
  awk -F, 'NR > 1 { total += $3 * $4 * 100 } END { printf "%.0f\n", total }' "$file"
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

# best_sellers FILE: prints the three items ordered most often
best_sellers() {
  local file="$1" count name
  tail -n +2 "$file" | cut -d, -f2 | sort | uniq -c | sort -rn | head -n 3 |
    while read -r count name; do
      echo "  $name ($count)"
    done
}

# payments FILE: prints how many orders were paid by card and by cash
payments() {
  local file="$1" method
  for method in card cash; do
    echo "  $method: $(grep -c ",$method\$" "$file")"
  done
}

main() {
  [[ -d till ]] || { echo "Run me from the learn-bash-practice folder" >&2; exit 1; }

  local day="${1:-2026-12-05}"
  local file="till/$day.csv"
  local orders pence

  if ! has_export "$day"; then
    echo "No till export for $day" >&2
    exit 1
  fi

  orders=$(count_orders "$file")
  pence=$(takings "$file")

  echo "Sales report for $day ($(busyness "$orders"))"
  echo "Orders:  $orders"
  echo "Takings: $(money "$pence")"
  echo "Average: $(money $((pence / orders)))"
  echo "Best sellers:"
  best_sellers "$file"
  echo "Paid by:"
  payments "$file"
}

main "$@"
