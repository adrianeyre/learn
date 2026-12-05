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


class Milk:
    """A milk a drink can be made with, and what it adds to the price."""

    def __init__(self, name: str, price: int) -> None:
        self.name = name
        self.price = price


class Extra:
    """Something added to a drink, such as an extra shot, and what it adds to the price."""

    def __init__(self, name: str, price: int) -> None:
        self.name = name
        self.price = price


OAT = Milk("oat", 40)
SOYA = Milk("soya", 40)
EXTRA_SHOT = Extra("extra shot", 60)
SYRUP = Extra("vanilla syrup", 50)

# The words the till understands after a "+", such as latte+oat+shot.
MILKS = {"oat": OAT, "soya": SOYA}
EXTRAS = {"shot": EXTRA_SHOT, "syrup": SYRUP}


class Drink(MenuItem):
    """A drink. It has a size, and may have a milk and some extras: it doesn't inherit them, it holds them."""

    LARGE_EXTRA = 50

    def __init__(
        self, name: str, price: int, size: str = "regular", milk: Milk | None = None, extras: tuple[Extra, ...] = ()
    ) -> None:
        super().__init__(name, price)
        if size not in ("regular", "large"):
            raise ValueError(f"a drink is regular or large, not {size!r}")
        self.size = size
        self.milk = milk
        self.extras = extras

    def unit_price(self) -> int:
        price = self.price
        if self.size == "large":
            price += self.LARGE_EXTRA
        if self.milk is not None:
            price += self.milk.price
        return price + sum(extra.price for extra in self.extras)

    def label(self) -> str:
        label = f"Large {self.name}" if self.size == "large" else super().label()
        added = ([f"{self.milk.name} milk"] if self.milk is not None else []) + [extra.name for extra in self.extras]
        if added:
            label += " with " + ", ".join(added)
        return label

    def with_options(self, words: list[str]) -> "Drink":
        """Return a new drink like this one, with a milk or extras such as ["oat", "shot"]."""
        milk = self.milk
        extras = list(self.extras)
        for word in words:
            if word in MILKS:
                milk = MILKS[word]
            elif word in EXTRAS:
                extras.append(EXTRAS[word])
            else:
                raise ValueError(f"{word!r} isn't a milk or an extra: use {', '.join([*MILKS, *EXTRAS])}")
        return Drink(self.name, self.price, self.size, milk, tuple(extras))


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
    """Return the item for sale with this name. A drink's name may have options: latte+oat+shot."""
    name, *options = name.split("+")
    if name not in FOR_SALE:
        raise KeyError(f"{name!r} isn't on the menu")
    item = FOR_SALE[name]
    if not options:
        return item
    if not isinstance(item, Drink):
        raise ValueError(f"only drinks have options, and {name} isn't a drink")
    return item.with_options(options)
