"""Works out what an order costs. Changes only when prices or discounts change."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Price:
    subtotal: int
    discount: int
    total: int


class PriceCalculator:
    def __init__(self, menu):
        self.menu = menu

    def price(self, items, discount_code=None):
        menu_items = [self.menu.find(item) for item in items]
        subtotal = sum(item.price for item in menu_items)
        if discount_code is None:
            discount = 0
        elif discount_code == "STAFF":
            discount = subtotal * 20 // 100
        elif discount_code == "HAPPYHOUR":
            discount = 50 * len([item for item in menu_items if item.kind == "drink"])
        elif discount_code == "STUDENT":
            discount = subtotal * 10 // 100
        else:
            raise ValueError(f"{discount_code} is not a discount code")
        return Price(subtotal, discount, subtotal - discount)
