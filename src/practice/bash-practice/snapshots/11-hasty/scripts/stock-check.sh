#!/usr/bin/env bash
# Checks the stockroom against the minimum the café likes to keep of each item.
# Usage: scripts/stock-check.sh [--low] [ITEM]   --low lists only what's running low
# Changed in a hurry on Saturday night, to add --low and to work from any folder.
set -euo pipefail

low_only=no
if [ "${1:-}" == --low ]; then
  low_only=yes
  shift
fi
wanted=${1:-}
low=0
found=0
cd $(dirname $0)/..

while IFS=, read item on_hand minimum; do
  [[ $item == "#"* || $item == item ]] && continue
  [[ -n $wanted && $item != $wanted ]] && continue
  found=$((found + 1))
  if [ $on_hand -lt $minimum ]; then
    echo "LOW: $item ($on_hand left, minimum $minimum)"
    low=$((low + 1))
  elif [ $low_only = no ]; then
    echo "OK:  $item ($on_hand left)"
  fi
  [[ -n $wanted ]] && break
done <stock/levels.csv

if [ $found -eq 0 ]; then
  echo "Unknown item: $wanted" >&2
  exit 1
fi
echo "$low of $found low"
