"""What the till needs from anything it sells."""

from typing import Protocol


class Sellable(Protocol):
    """Anything with these three methods can go on an order: a Drink, a Food, a GiftCard, or something new.

    It doesn't have to inherit from Sellable. mypy checks that it has the methods, with the right types.
    """

    def label(self) -> str:
        """What the receipt calls it."""
        ...

    def unit_price(self) -> int:
        """What one of these costs, in pence."""
        ...

    def vat_in(self, pence: int) -> float:
        """How much of a price paid for this is VAT, in pence."""
        ...
