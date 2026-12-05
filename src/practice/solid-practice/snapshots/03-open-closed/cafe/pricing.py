"""Works out what an order costs. New discounts plug in without changing this file."""

from abc import ABC, abstractmethod
from dataclasses import dataclass


@dataclass(frozen=True)
class Price:
    subtotal: int
    discount: int
    total: int


class Discount(ABC):
    """One kind of discount. Every discount has a code and works out how much to take off."""

    code = ""

    @abstractmethod
    def amount_off(self, menu_items, subtotal):
        """How many pence to take off this order."""


class PriceCalculator:
    def __init__(self, menu, discounts):
        self.menu = menu
        self.discounts = {discount.code: discount for discount in discounts}

    def price(self, items, discount_code=None):
        menu_items = [self.menu.find(item) for item in items]
        subtotal = sum(item.price for item in menu_items)
        discount = 0
        if discount_code is not None:
            if discount_code not in self.discounts:
                raise ValueError(f"{discount_code} is not a discount code")
            discount = self.discounts[discount_code].amount_off(menu_items, subtotal)
        return Price(subtotal, discount, subtotal - discount)
