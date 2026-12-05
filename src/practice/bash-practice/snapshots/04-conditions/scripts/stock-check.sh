#!/usr/bin/env bash
# Checks one stockroom item against the minimum the café likes to keep.
# Usage: scripts/stock-check.sh ITEM   e.g. scripts/stock-check.sh "oat milk (l)"

item="$1"
line=$(grep -F "$item," stock/levels.csv)

if [[ -z $line ]]; then
  echo "Unknown item: $item" >&2
  exit 1
fi

on_hand=$(echo "$line" | cut -d, -f2)
minimum=$(echo "$line" | cut -d, -f3)

if [[ $on_hand -lt $minimum ]]; then
  echo "LOW: $item ($on_hand left, minimum $minimum)"
else
  echo "OK: $item ($on_hand left)"
fi
