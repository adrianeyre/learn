"""What the café sells. Changes only when the menu changes."""

from dataclasses import dataclass


@dataclass(frozen=True)
class MenuItem:
    name: str
    kind: str  # "drink" or "food"
    price: int  # in pence


CAFE_MENU = [
    MenuItem("coffee", "drink", 250),
    MenuItem("tea", "drink", 200),
    MenuItem("latte", "drink", 320),
    MenuItem("flat-white", "drink", 290),
    MenuItem("toast", "food", 150),
    MenuItem("scone", "food", 220),
]


class Menu:
    def __init__(self, items=CAFE_MENU):
        self.items = {item.name: item for item in items}

    def find(self, name):
        if name not in self.items:
            raise ValueError(f"{name} is not on the menu")
        return self.items[name]
