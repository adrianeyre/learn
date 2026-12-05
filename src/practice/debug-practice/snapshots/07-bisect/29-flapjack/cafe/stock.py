"""Stock: what each item is made from, what the café starts the day with, and when to reorder."""

from cafe.orders import Order

# What one of each item uses up.
RECIPES = {
    "Espresso": {"coffee beans": 18},
    "Americano": {"coffee beans": 18},
    "Flat White": {"milk": 150, "coffee beans": 18},
    "Latte": {"milk": 250, "coffee beans": 18},
    "Cappuccino": {"milk": 180, "coffee beans": 18},
    "Mocha": {"milk": 200, "coffee beans": 18, "chocolate": 25},
    "Oat Latte": {"oat milk": 250, "coffee beans": 18},
    "English Breakfast": {"tea bags": 1},
    "Earl Grey": {"tea bags": 1},
    "Peppermint Tea": {"tea bags": 1},
    "Hot Chocolate": {"milk": 250, "chocolate": 30},
    "Chai Latte": {"milk": 250, "chai": 20},
    "Orange Juice": {"orange juice": 250},
    "Iced Latte": {"milk": 250, "coffee beans": 18},
    "Croissant": {"croissants": 1},
    "Pain au Chocolat": {"pains au chocolat": 1},
    "Cinnamon Bun": {"cinnamon buns": 1},
    "Scone": {"scones": 1},
    "Sausage Roll": {"sausage rolls": 1},
    "Brownie": {"brownies": 1},
    "Banana Bread": {"banana bread slices": 1},
    "Carrot Cake": {"carrot cake slices": 1},
    "Flapjack": {"flapjacks": 1},
    "Lemon Drizzle": {"lemon drizzle slices": 1},
}
UNITS = {"coffee beans": "g", "milk": "ml", "orange juice": "ml", "chocolate": "g", "chai": "g", "oat milk": "ml"}  # everything else is counted one by one

# The morning delivery, and the level at which the closing report asks for more.
STARTING_STOCK = {
    "coffee beans": 3000,
    "milk": 16000,
    "tea bags": 100,
    "orange juice": 4000,
    "croissants": 40,
    "pains au chocolat": 20,
    "cinnamon buns": 20,
    "brownies": 15,
    "lemon drizzle slices": 12,
    "chocolate": 1000,
    "banana bread slices": 12,
    "chai": 500,
    "scones": 15,
    "sausage rolls": 12,
    "carrot cake slices": 12,
    "oat milk": 6000,
    "flapjacks": 12,
}
REORDER_AT = {
    "coffee beans": 1000,
    "milk": 4000,
    "tea bags": 20,
    "orange juice": 1000,
    "croissants": 8,
    "pains au chocolat": 5,
    "cinnamon buns": 5,
    "brownies": 3,
    "lemon drizzle slices": 3,
    "chocolate": 250,
    "banana bread slices": 3,
    "chai": 100,
    "scones": 3,
    "sausage rolls": 3,
    "carrot cake slices": 3,
    "oat milk": 1500,
    "flapjacks": 3,
}


class OutOfStock(Exception):
    """An order needs more of something than the café has left."""


def amount(ingredient: str, level: int) -> str:
    """('milk', 8000) -> '8000 ml', and ('croissants', 30) -> '30'."""
    unit = UNITS.get(ingredient)
    return f"{level} {unit}" if unit else str(level)


def use(stock: dict[str, int], order: Order) -> dict[str, int]:
    """The stock left after making `order`. Raises OutOfStock if anything runs out."""
    left = dict(stock)
    for line in order.lines:
        for ingredient, per_item in RECIPES[line.item].items():
            needed = per_item * line.qty
            if needed > left[ingredient]:
                raise OutOfStock(
                    f"order {order.number}: {line.qty} x {line.item} needs {amount(ingredient, needed)} of "
                    f"{ingredient}, but only {amount(ingredient, left[ingredient])} is left"
                )
            left[ingredient] -= needed
    return left


def to_reorder(stock: dict[str, int]) -> list[str]:
    """Everything at or below its reorder level."""
    return [ingredient for ingredient, level in stock.items() if level <= REORDER_AT[ingredient]]
