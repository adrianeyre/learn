"""The Learn Café's Till: Orders, Stamps and the stockroom, all in one place."""

MENU = {
    "latte": {"name": "Latte", "price": 3.20, "kind": "drink", "recipe": {"milk": 0.25, "coffee": 0.018}},
    "flat-white": {"name": "Flat White", "price": 3.40, "kind": "drink", "recipe": {"milk": 0.15, "coffee": 0.018}},
    "tea": {"name": "Tea", "price": 2.10, "kind": "drink", "recipe": {"tea": 1}},
    "croissant": {"name": "Croissant", "price": 2.60, "kind": "food", "recipe": {"croissant": 1}},
}

STAMPS_PER_FREE_DRINK = 8
# When an Ingredient drops below its Reorder Level, raise a Purchase Order for the Reorder Amount.
REORDER_LEVELS = {"milk": 2.0, "coffee": 0.5, "tea": 20, "croissant": 4}
REORDER_AMOUNTS = {"milk": 12.0, "coffee": 2.0, "tea": 80, "croissant": 12}


class Till:
    def __init__(self):
        self.stock = {"milk": 6.0, "coffee": 1.0, "tea": 80, "croissant": 4}
        self.stamps = {}
        self.free_drinks = {}
        self.orders = []
        self.purchase_orders = []

    def place_order(self, customer, menu_items):
        """Place a Customer's Order for some Menu Items, and return its total."""
        total = 0
        for code in menu_items:
            menu_item = MENU[code]
            total += menu_item["price"]
            for ingredient, amount in menu_item["recipe"].items():
                self.stock[ingredient] -= amount
                if self.stock[ingredient] < REORDER_LEVELS[ingredient]:
                    self.raise_purchase_order(ingredient)
            if menu_item["kind"] == "drink":
                self.stamps[customer] = self.stamps.get(customer, 0) + 1
                if self.stamps[customer] == STAMPS_PER_FREE_DRINK:
                    self.stamps[customer] = 0
                    self.free_drinks[customer] = self.free_drinks.get(customer, 0) + 1
        self.orders.append({"customer": customer, "menu_items": menu_items, "total": total})
        return total

    def raise_purchase_order(self, ingredient):
        """Ask the supplier for more of an Ingredient, unless a Purchase Order for it is already open."""
        if any(purchase_order["ingredient"] == ingredient for purchase_order in self.purchase_orders):
            return
        self.purchase_orders.append({"ingredient": ingredient, "amount": REORDER_AMOUNTS[ingredient]})
