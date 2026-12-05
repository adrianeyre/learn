"""The café's menu."""

from cafe.sellable import Sellable


class MenuItem:
    """Something on the menu: a name and a price in pence."""

    def __init__(self, name: str, price: int) -> None:
        self.name = name
        self.price = price  # goes through the setter below, so it is checked too

    @property
    def price(self) -> int:
        """The menu price in pence."""
        return self._price

    @price.setter
    def price(self, pence: int) -> None:
        if pence < 0:
            raise ValueError(f"a price can't be negative: {pence}")
        self._price = pence

    def unit_price(self) -> int:
        """What one of these costs, in pence."""
        return self.price

    def label(self) -> str:
        """What the receipt calls it."""
        return self.name.capitalize()

    def vat_in(self, pence: int) -> float:
        """How much of a price paid for this is VAT: a sixth, because 20% VAT is included."""
        return pence / 6


class Drink(MenuItem):
    """A drink. A large one costs 50p more."""

    LARGE_EXTRA = 50

    def __init__(self, name: str, price: int, size: str = "regular") -> None:
        super().__init__(name, price)
        if size not in ("regular", "large"):
            raise ValueError(f"a drink is regular or large, not {size!r}")
        self.size = size

    def unit_price(self) -> int:
        if self.size == "large":
            return self.price + self.LARGE_EXTRA
        return self.price

    def label(self) -> str:
        if self.size == "large":
            return f"Large {self.name}"
        return super().label()


class Food(MenuItem):
    """Something to eat. Yesterday's bakes are half price."""

    def __init__(self, name: str, price: int, day_old: bool = False) -> None:
        super().__init__(name, price)
        self.day_old = day_old

    def unit_price(self) -> int:
        if self.day_old:
            return self.price // 2
        return self.price

    def label(self) -> str:
        if self.day_old:
            return f"{super().label()} (day-old)"
        return super().label()


class GiftCard:
    """A gift card. It isn't food or drink, so it isn't a MenuItem, but the till can sell it just the same."""

    def __init__(self, value: int) -> None:
        self.name = "gift-card"
        self.value = value

    def unit_price(self) -> int:
        return self.value

    def label(self) -> str:
        return "Gift card"

    def vat_in(self, pence: int) -> float:
        """Gift cards have no VAT: it is paid when the card is spent."""
        return 0.0


MENU: list[MenuItem] = [
    Drink("latte", 320),
    Drink("cappuccino", 310),
    Drink("tea", 220),
    Food("scone", 250),
    Food("toastie", 450),
]

# Everything the till can sell, by name: the menu, and a £10 gift card.
FOR_SALE: dict[str, Sellable] = {item.name: item for item in MENU} | {"gift-card": GiftCard(1000)}


def find_item(name: str) -> Sellable:
    """Return the item for sale with this name."""
    if name not in FOR_SALE:
        raise KeyError(f"{name!r} isn't on the menu")
    return FOR_SALE[name]
