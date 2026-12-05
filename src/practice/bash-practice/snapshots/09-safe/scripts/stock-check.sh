#!/usr/bin/env bash
# Checks the stockroom against the minimum the café likes to keep of each item.
# Usage: scripts/stock-check.sh [ITEM]   every item, or just ITEM, e.g. scripts/stock-check.sh "oat milk (l)"
set -euo pipefail

wanted="${1:-}"
low=0
found=0

while IFS=, read -r item on_hand minimum; do
  # Skip the comment line at the top, and the header.
  if [[ $item == "#"* || $item == item ]]; then
    continue
  fi
  if [[ -n $wanted && $item != "$wanted" ]]; then
    continue
  fi
  found=$((found + 1))
  if [[ $on_hand -lt $minimum ]]; then
    echo "LOW: $item ($on_hand left, minimum $minimum)"
    low=$((low + 1))
  else
    echo "OK:  $item ($on_hand left)"
  fi
  # Looking for one item, and found it: no need to read the rest of the file.
  if [[ -n $wanted ]]; then
    break
  fi
done <stock/levels.csv

if [[ $found -eq 0 ]]; then
  echo "Unknown item: $wanted" >&2
  exit 1
fi
echo "$low of $found low"
