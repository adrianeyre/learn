"""Lesson 4: Python's private names are a convention, plus a little name-mangling.

Run it from the top of the repository: python -m examples.private_names
"""

from cafe.orders import Order


class Till:
    def __init__(self) -> None:
        self._float = 5000  # one underscore: "private, please don't touch"
        self.__pin = "1234"  # two underscores: Python renames it to _Till__pin


order = Order.from_words(["latte"])
print("One underscore still works from outside:", {item.name: n for item, n in order._quantities.items()})

till = Till()
print("So does this:", till._float)
try:
    print(till.__pin)
except AttributeError as error:
    print("Two underscores:", error)
print("But the mangled name works:", till._Till__pin)
