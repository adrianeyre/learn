#!/usr/bin/env bash
# Orders on each day the till has an export, with a bar of # marks (one for every 2 orders).
# Usage: scripts/week.sh
set -euo pipefail

total=0
for file in till/*.csv; do
  day="${file#till/}"
  day="${day%.csv}"
  orders=$(($(wc -l <"$file") - 1))
  bar=""
  for ((i = 0; i < orders / 2; i++)); do
    bar+="#"
  done
  printf '%s %3d %s\n' "$day" "$orders" "$bar"
  total=$((total + orders))
done
echo "Total: $total orders"
