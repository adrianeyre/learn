"""The café's menu, and looking an item up by name."""

from dataclasses import dataclass

# The menu as the café thinks of it: sections, then groups, then items with their prices in pence.
MENU_TREE = {
    "Drinks": {
        "Coffee": {
            "Espresso": 250,
            "Americano": 280,
            "Flat White": 320,
            "Latte": 320,
            "Cappuccino": 320,
            "Mocha": 350,
        },
        "Tea": {
            "English Breakfast": 220,
            "Earl Grey": 230,
            "Green Tea": 230,
            "Peppermint": 220,
        },
        "Cold Drinks": {
            "Iced Latte": 340,
            "Orange Juice": 260,
            "Sparkling Water": 180,
        },
    },
    "Food": {
        "Pastries": {
            "Croissant": 260,
            "Pain au Chocolat": 290,
            "Cinnamon Bun": 310,
        },
        "Sandwiches": {
            "Cheese Toastie": 450,
            "Hummus Wrap": 480,
            "Egg Mayo": 420,
        },
        "Cakes": {
            "Carrot Cake": 350,
            "Lemon Drizzle": 330,
            "Brownie": 300,
        },
    },
}


@dataclass(frozen=True)
class MenuItem:
    name: str
    group: str
    price: int  # in pence: 320 is £3.20


# The same menu as one flat list, in the order it's printed.
MENU = [
    MenuItem(name, group, price)
    for groups in MENU_TREE.values()
    for group, items in groups.items()
    for name, price in items.items()
]


# The same menu again, as a dict from name to item: finding a name takes one step, however long the menu.
MENU_BY_NAME = {item.name: item for item in MENU}


def find_item(name):
    """The menu item called `name`, or None if the café doesn't sell it."""
    return MENU_BY_NAME.get(name)


def format_price(pence):
    """320 -> '£3.20'."""
    return f"£{pence // 100}.{pence % 100:02d}"
