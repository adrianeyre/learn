#!/usr/bin/env bash
# Looks up the price of something on the menu.
# Usage: scripts/price.sh ITEM   e.g. scripts/price.sh "flat white" (upper or lower case)
set -euo pipefail

if [[ $# -ne 1 ]]; then
  echo "Usage: scripts/price.sh ITEM" >&2
  exit 2
fi
item="$1"

case "${item,,}" in
  latte | "iced latte") price=3.20 ;;
  "flat white") price=2.90 ;;
  cappuccino) price=3.10 ;;
  americano) price=2.60 ;;
  tea | "green tea" | "mint tea") price=2.00 ;;
  "hot chocolate") price=2.80 ;;
  croissant) price=2.40 ;;
  scone*) price=2.20 ;;
  "bacon roll") price=3.80 ;;
  "cheese toastie") price=4.20 ;;
  *)
    echo "Not on the menu: $item" >&2
    exit 1
    ;;
esac

echo "$item: $price"
