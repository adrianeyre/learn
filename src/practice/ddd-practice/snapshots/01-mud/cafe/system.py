"""The Learn Café's till: orders, loyalty points and the stockroom, all in one place."""

PRODUCTS = {
    "latte": {"name": "Latte", "price": 3.20, "type": "drink", "items": {"milk": 0.25, "coffee": 0.018}},
    "flat-white": {"name": "Flat White", "price": 3.40, "type": "drink", "items": {"milk": 0.15, "coffee": 0.018}},
    "tea": {"name": "Tea", "price": 2.10, "type": "drink", "items": {"tea": 1}},
    "croissant": {"name": "Croissant", "price": 2.60, "type": "food", "items": {"croissant": 1}},
}

# When an item drops below its level, order more from the supplier.
LEVELS = {"milk": 2.0, "coffee": 0.5, "tea": 20, "croissant": 4}
AMOUNTS = {"milk": 12.0, "coffee": 2.0, "tea": 80, "croissant": 12}


class System:
    def __init__(self):
        self.items = {"milk": 6.0, "coffee": 1.0, "tea": 80, "croissant": 4}
        self.points = {}
        self.free = {}
        self.orders = []
        self.pending = []

    def process(self, user, products):
        """Process an order."""
        total = 0
        for p in products:
            product = PRODUCTS[p]
            total += product["price"]
            for item, amount in product["items"].items():
                self.items[item] -= amount
                if self.items[item] < LEVELS[item]:
                    self.order(item)
            if product["type"] == "drink":
                self.points[user] = self.points.get(user, 0) + 1
                if self.points[user] == 8:
                    self.points[user] = 0
                    self.free[user] = self.free.get(user, 0) + 1
        self.orders.append({"user": user, "products": products, "total": total})
        return total

    def order(self, item):
        """Order more of an item from the supplier, unless an order is already on its way."""
        if any(o["item"] == item for o in self.pending):
            return
        self.pending.append({"item": item, "amount": AMOUNTS[item]})
