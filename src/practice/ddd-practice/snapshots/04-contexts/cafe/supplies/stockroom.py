"""The stockroom: how much of each Ingredient is left, and the Purchase Orders raised to buy more."""

from cafe.supplies.recipes import RECIPES

# When an Ingredient drops below its Reorder Level, raise a Purchase Order for the Reorder Amount.
REORDER_LEVELS = {"milk": 2.0, "coffee": 0.5, "tea": 20, "croissant": 4}
REORDER_AMOUNTS = {"milk": 12.0, "coffee": 2.0, "tea": 80, "croissant": 12}


class Stockroom:
    def __init__(self):
        self.stock = {"milk": 6.0, "coffee": 1.0, "tea": 80, "croissant": 4}
        self.purchase_orders = []

    def use(self, menu_items):
        """Take the Ingredients for some sold Menu Items out of stock."""
        for code in menu_items:
            for ingredient, amount in RECIPES[code].items():
                self.stock[ingredient] -= amount
                if self.stock[ingredient] < REORDER_LEVELS[ingredient]:
                    self.raise_purchase_order(ingredient)

    def raise_purchase_order(self, ingredient):
        """Ask the supplier for more of an Ingredient, unless a Purchase Order for it is already open."""
        if any(purchase_order["ingredient"] == ingredient for purchase_order in self.purchase_orders):
            return
        self.purchase_orders.append({"ingredient": ingredient, "amount": REORDER_AMOUNTS[ingredient]})
