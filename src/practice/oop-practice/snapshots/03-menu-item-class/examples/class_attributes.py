"""Lesson 2: instance attributes, class attributes, and the shared-list trap.

Run it from the top of the repository: python -m examples.class_attributes
"""


class Cup:
    size = "regular"  # a class attribute: one value, shared by every cup
    extras: list[str] = []  # a class attribute too: ONE list, shared by every cup

    def __init__(self, milk: str) -> None:
        self.milk = milk  # an instance attribute: each cup has its own


first = Cup("oat")
second = Cup("whole")
print("Milk:", first.milk, "and", second.milk)
print("Size:", first.size, "and", second.size)

first.extras.append("syrup")
print("Extras on the second cup:", second.extras)


class BetterCup:
    def __init__(self, milk: str) -> None:
        self.milk = milk
        self.extras: list[str] = []  # a new list for every cup


first_better = BetterCup("oat")
second_better = BetterCup("whole")
first_better.extras.append("syrup")
print("Extras on the second better cup:", second_better.extras)
