"""Quantity: a value object."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Quantity:
    """An amount of an Ingredient in whole units, such as Quantity(250, "ml") of milk.

    A value object: it has no identity and never changes. Adding or taking away makes a new Quantity, and only
    works for the same unit, so 250 ml of milk can't be taken from 18 g of coffee by mistake.
    """

    amount: int
    unit: str

    def __post_init__(self):
        if not isinstance(self.amount, int):
            raise TypeError(f"a Quantity is a whole number, such as Quantity(250, 'ml'), not {self.amount!r}")

    def _check(self, other):
        if other.unit != self.unit:
            raise ValueError(f"can't mix {self} and {other}")

    def __add__(self, other):
        self._check(other)
        return Quantity(self.amount + other.amount, self.unit)

    def __sub__(self, other):
        self._check(other)
        return Quantity(self.amount - other.amount, self.unit)

    def __mul__(self, times):
        return Quantity(self.amount * times, self.unit)

    def __lt__(self, other):
        self._check(other)
        return self.amount < other.amount

    def __str__(self):
        return f"{self.amount} {self.unit}"
