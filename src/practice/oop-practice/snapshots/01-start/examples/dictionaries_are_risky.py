"""Lesson 1: three ways the till's dictionaries make change risky.

Run it from the top of the repository: python -m examples.dictionaries_are_risky
"""

from cafe.menu import find_item
from cafe.orders import order_total, parse_words

# 1. A typo in a key is only found when that line runs.
latte = find_item("latte")
try:
    print(latte["prise"])
except KeyError as error:
    print("1. A typo in a key:", repr(error))

# 2. Any code can set any value to anything, even a quantity of -2.
order = parse_words(["latte=2"])
order["lines"][0]["quantity"] = -2
print("2. The total for -2 lattes:", order_total(order))

# 3. The order holds the menu's own dictionary, so changing one changes the other.
order["lines"][0]["item"]["price"] = 0
print("3. The menu's latte now costs:", find_item("latte")["price"])
