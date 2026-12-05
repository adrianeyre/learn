"""The Learn Café's menu: every item, its section and its price in pence."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Item:
    name: str
    section: str  # coffee, tea, hot, cold, pastry, cake or savoury
    price: int  # in pence, so £3.30 is 330


MENU = {
    item.name: item
    for item in [
        Item("Espresso", "coffee", 220),
        Item("Americano", "coffee", 280),
        Item("Flat White", "coffee", 320),
        Item("Latte", "coffee", 330),
        Item("Cappuccino", "coffee", 330),
        Item("Mocha", "coffee", 360),
        Item("Oat Latte", "coffee", 360),
        Item("English Breakfast", "tea", 220),
        Item("Earl Grey", "tea", 230),
        Item("Peppermint Tea", "tea", 220),
        Item("Chai Latte", "tea", 340),
        Item("Hot Chocolate", "hot", 310),
        Item("Orange Juice", "cold", 250),
        Item("Iced Latte", "cold", 350),
        Item("Croissant", "pastry", 250),
        Item("Pain au Chocolat", "pastry", 280),
        Item("Cinnamon Bun", "pastry", 310),
        Item("Scone", "pastry", 260),
        Item("Brownie", "cake", 290),
        Item("Lemon Drizzle", "cake", 300),
        Item("Carrot Cake", "cake", 320),
        Item("Sausage Roll", "savoury", 350),
        Item("Banana Bread", "cake", 290),
        Item("Flapjack", "cake", 240),
    ]
}

DRINKS = {"coffee", "tea", "hot", "cold"}


def find(name: str) -> Item:
    """The menu item called `name`. Raises KeyError for anything that isn't on the menu."""
    return MENU[name]


def format_price(pence: int) -> str:
    """330 -> '£3.30', and -50 -> '-£0.50'."""
    sign = "-" if pence < 0 else ""
    pence = abs(pence)
    return f"{sign}£{pence // 100}.{pence % 100:02d}"
