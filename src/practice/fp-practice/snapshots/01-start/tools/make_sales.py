"""python tools/make_sales.py LINES > FILE: make up a big sales file, the same one every time, for Lesson 9.

The lines look like data/sales.csv: a receipt number, a time, an item, how many and a discount code.
"""

import random
import sys

ITEMS = ["latte", "flat white", "tea", "hot chocolate", "croissant", "scone", "toastie"]
DISCOUNTS = ["", "", "", "", "", "STAFF", "STUDENT", "TWOFORONE"]


def main():
    lines = int(sys.argv[1]) if len(sys.argv) > 1 else 1_000_000
    chance = random.Random(2026)
    print("receipt,time,item,quantity,discount")
    written = 0
    receipt = 0
    while written < lines:
        receipt += 1
        minute = 7 * 60 + written * 12 * 60 // lines
        discount = chance.choice(DISCOUNTS)
        for _ in range(min(chance.randint(1, 3), lines - written)):
            item = chance.choice(ITEMS)
            quantity = chance.randint(1, 4)
            print(f"R{receipt},{minute // 60:02d}:{minute % 60:02d},{item},{quantity},{discount}")
            written += 1


main()
