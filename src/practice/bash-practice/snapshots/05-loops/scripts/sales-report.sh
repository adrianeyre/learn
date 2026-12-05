#!/usr/bin/env bash
# The café's end-of-day sales report for one day's till export.
# Usage: scripts/sales-report.sh [DAY]   e.g. scripts/sales-report.sh 2026-12-04 (DAY is 2026-12-05 if you leave it out)

[[ -d till ]] || { echo "Run me from the learn-bash-practice folder" >&2; exit 1; }

day="${1:-2026-12-05}"
file="till/$day.csv"

if [[ ! -f $file ]]; then
  echo "No till export for $day" >&2
  exit 1
fi

orders=$(($(wc -l <"$file") - 1))
pence=$(awk -F, 'NR > 1 { total += $3 * $4 * 100 } END { printf "%.0f", total }' "$file")
average=$((pence / orders))

if [[ $orders -ge 30 ]]; then
  busy="busy"
elif [[ $orders -ge 20 ]]; then
  busy="steady"
else
  busy="quiet"
fi

echo "Sales report for $day ($busy)"
echo "Orders:  $orders"
echo "Takings: $((pence / 100)).$(printf '%02d' $((pence % 100)))"
echo "Average: $((average / 100)).$(printf '%02d' $((average % 100)))"

echo "Best sellers:"
tail -n +2 "$file" | cut -d, -f2 | sort | uniq -c | sort -rn | head -n 3 |
  while read -r count name; do
    echo "  $name ($count)"
  done

echo "Paid by:"
for method in card cash; do
  paid=$(grep -c ",$method\$" "$file")
  echo "  $method: $paid"
done
