"""The Stockroom: how much of each Ingredient is left."""

from cafe.supplies.quantity import Quantity
from cafe.supplies.recipes import RECIPES

# Below its Reorder Level, an Ingredient is running low. Restocking brings it back up to its Full Level.
REORDER_LEVELS = {
    "milk": Quantity(2000, "ml"),
    "coffee": Quantity(500, "g"),
    "tea": Quantity(20, "bags"),
    "croissant": Quantity(4, "pieces"),
}
FULL_LEVELS = {
    "milk": Quantity(12000, "ml"),
    "coffee": Quantity(2000, "g"),
    "tea": Quantity(160, "bags"),
    "croissant": Quantity(16, "pieces"),
}


class Stockroom:
    def __init__(self):
        self.stock = {
            "milk": Quantity(6000, "ml"),
            "coffee": Quantity(1000, "g"),
            "tea": Quantity(80, "bags"),
            "croissant": Quantity(4, "pieces"),
        }
        self.purchase_orders = []

    def use(self, sold):
        """Take the Ingredients for some sold Menu Items out of stock. `sold` maps each Menu Item to how many."""
        for code, how_many in sold.items():
            for ingredient, amount in RECIPES[code].items():
                self.stock[ingredient] = self.stock[ingredient] - amount * how_many

    def running_low(self):
        """Ingredients below their Reorder Level, with no Purchase Order on its way yet."""
        on_order = {purchase_order.ingredient for purchase_order in self.purchase_orders}
        return [
            ingredient
            for ingredient, left in self.stock.items()
            if left < REORDER_LEVELS[ingredient] and ingredient not in on_order
        ]

    def shortfall(self, ingredient):
        """How much more of an Ingredient it takes to get back up to its Full Level."""
        return FULL_LEVELS[ingredient] - self.stock[ingredient]

    def record(self, purchase_order):
        """Remember a Purchase Order that's been raised, so it isn't raised twice."""
        self.purchase_orders.append(purchase_order)
