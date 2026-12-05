"""Lesson 9: identity (is) and equality (==), and why keys must not change.

Run it from the top of the repository: python -m examples.identity_and_equality
"""

from dataclasses import FrozenInstanceError

from cafe.menu import Drink

first = Drink("latte", 320)
second = Drink("latte", 320)
print("first == second:", first == second)
print("first is second:", first is second)

prices = {first: "on the board"}
print("Look up with an equal drink:", prices[second])

try:
    first.price = 0  # type: ignore[misc]
except FrozenInstanceError as error:
    print("Change a frozen drink:", error)

try:
    print({["latte"]: 320})  # type: ignore[dict-item]
except TypeError as error:
    print("A list as a key:", error)
