#!/usr/bin/env bash
# The café's end-of-day sales report: the commands from notes/end-of-day.txt, saved in one place.
# Usage: scripts/sales-report.sh

echo "Orders:"
tail -n +2 till/2026-12-05.csv | wc -l

echo "Takings:"
awk -F, 'NR > 1 { total += $3 * $4 } END { printf "%.2f\n", total }' till/2026-12-05.csv

echo "Best sellers:"
tail -n +2 till/2026-12-05.csv | cut -d, -f2 | sort | uniq -c | sort -rn | head -n 3
