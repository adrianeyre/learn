"""Money: a value object."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Money:
    """An amount of money, in whole pence, so £3.20 is Money(320).

    A value object: it has no identity, only a value. Two Money(320) are equal and can be swapped for each other,
    and it never changes. Adding two amounts makes a new one.
    """

    pence: int

    def __post_init__(self):
        if not isinstance(self.pence, int):
            raise TypeError(f"Money is a whole number of pence, such as Money(320), not {self.pence!r}")
        if self.pence < 0:
            raise ValueError(f"Money can't be negative: {self.pence}p")

    def __add__(self, other):
        return Money(self.pence + other.pence)

    def __mul__(self, times):
        return Money(self.pence * times)

    def __str__(self):
        return f"£{self.pence // 100}.{self.pence % 100:02d}"
