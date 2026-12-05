"""The café's menu."""


class MenuItem:
    """Something on the menu: a name, a kind ("drink", "food" or "gift card") and a price in pence."""

    def __init__(self, name: str, kind: str, price: int) -> None:
        self.name = name
        self.kind = kind
        self.price = price  # goes through the setter below, so it is checked too

    @property
    def price(self) -> int:
        """The price in pence."""
        return self._price

    @price.setter
    def price(self, pence: int) -> None:
        if pence < 0:
            raise ValueError(f"a price can't be negative: {pence}")
        self._price = pence


MENU: list[MenuItem] = [
    MenuItem("latte", "drink", 320),
    MenuItem("cappuccino", "drink", 310),
    MenuItem("tea", "drink", 220),
    MenuItem("scone", "food", 250),
    MenuItem("toastie", "food", 450),
    MenuItem("gift-card", "gift card", 1000),
]


def find_item(name: str) -> MenuItem:
    """Return the menu item with this name."""
    for item in MENU:
        if item.name == name:
            return item
    raise KeyError(f"{name!r} isn't on the menu")
