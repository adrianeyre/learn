"""The café's menu."""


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


MENU: list[MenuItem] = [
    Drink("latte", 320),
    Drink("cappuccino", 310),
    Drink("tea", 220),
    Food("scone", 250),
    Food("toastie", 450),
    MenuItem("gift-card", 1000),
]


def find_item(name: str) -> MenuItem:
    """Return the menu item with this name."""
    for item in MENU:
        if item.name == name:
            return item
    raise KeyError(f"{name!r} isn't on the menu")
