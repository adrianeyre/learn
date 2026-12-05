"""The Till: Customers place Orders here."""

from cafe.ordering.menu import MENU


class Till:
    def __init__(self):
        self.orders = []

    def place_order(self, customer, menu_items):
        """Place a Customer's Order for some Menu Items."""
        order = {
            "number": len(self.orders) + 1,
            "customer": customer,
            "menu_items": list(menu_items),
            "drinks": sum(1 for code in menu_items if MENU[code]["drink"]),
            "total": sum(MENU[code]["price"] for code in menu_items),
        }
        self.orders.append(order)
        return order
