"""Lesson 9: field() for defaults a dataclass can't take directly.

Run it from the top of the repository: python -m examples.dataclass_fields
"""

from dataclasses import dataclass, field

try:

    @dataclass
    class Tray:
        cups: list[str] = []  # the shared-list trap from Lesson 2: dataclasses refuse it

except ValueError as error:
    print("A list as a default:", error)


@dataclass
class BetterTray:
    cups: list[str] = field(default_factory=list)  # a new list for every tray
    table: int = field(default=0, compare=False)  # not used by ==


first, second = BetterTray(), BetterTray(table=4)
first.cups.append("latte")
print(first, second)
print("Equal, ignoring the table:", BetterTray(table=1) == BetterTray(table=2))
