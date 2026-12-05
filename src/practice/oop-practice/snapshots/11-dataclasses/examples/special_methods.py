"""Lesson 9: the special methods a dataclass writes for you, written by hand.

Run it from the top of the repository: python -m examples.special_methods
"""


class Milk:
    def __init__(self, name: str, price: int) -> None:
        self.name = name
        self.price = price

    def __repr__(self) -> str:  # for developers: repr(milk), the REPL, lists, debuggers
        return f"Milk(name={self.name!r}, price={self.price!r})"

    def __str__(self) -> str:  # for people: print(milk), f"{milk}"
        return f"{self.name} milk"

    def __eq__(self, other: object) -> bool:  # milk == other
        if not isinstance(other, Milk):
            return NotImplemented
        return (self.name, self.price) == (other.name, other.price)

    def __hash__(self) -> int:  # so a Milk can be a dictionary key or go in a set
        return hash((self.name, self.price))

    def __lt__(self, other: "Milk") -> bool:  # milk < other, and sorted()
        return (self.price, self.name) < (other.price, other.name)


oat = Milk("oat", 40)
print(repr(oat))
print(oat)
print("Equal:", oat == Milk("oat", 40), "Same object:", oat is Milk("oat", 40))
print("Cheapest first:", sorted([oat, Milk("whole", 0), Milk("soya", 40)]))
print("In a set:", len({oat, Milk("oat", 40)}))
