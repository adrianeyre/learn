"""The stockroom: how much of each Ingredient is left, and the Purchase Orders raised to buy more."""

from cafe.supplies.quantity import Quantity
from cafe.supplies.recipes import RECIPES

# When an Ingredient drops below its Reorder Level, raise a Purchase Order for the Reorder Amount.
REORDER_LEVELS = {
    "milk": Quantity(2000, "ml"),
    "coffee": Quantity(500, "g"),
    "tea": Quantity(20, "bags"),
    "croissant": Quantity(4, "pieces"),
}
REORDER_AMOUNTS = {
    "milk": Quantity(12000, "ml"),
    "coffee": Quantity(2000, "g"),
    "tea": Quantity(80, "bags"),
    "croissant": Quantity(12, "pieces"),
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
                if self.stock[ingredient] < REORDER_LEVELS[ingredient]:
                    self.raise_purchase_order(ingredient)

    def raise_purchase_order(self, ingredient):
        """Ask the supplier for more of an Ingredient, unless a Purchase Order for it is already open."""
        if any(purchase_order["ingredient"] == ingredient for purchase_order in self.purchase_orders):
            return
        self.purchase_orders.append({"ingredient": ingredient, "amount": REORDER_AMOUNTS[ingredient]})
