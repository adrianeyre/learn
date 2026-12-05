"""The café's discounts. To add one, write a new Discount class and add it to ALL_DISCOUNTS."""

from cafe.pricing import Discount


class StaffDiscount(Discount):
    """Staff get 20% off."""

    code = "STAFF"

    def amount_off(self, menu_items, subtotal):
        return subtotal * 20 // 100


class HappyHourDiscount(Discount):
    """50p off every drink."""

    code = "HAPPYHOUR"

    def amount_off(self, menu_items, subtotal):
        return 50 * len([item for item in menu_items if item.kind == "drink"])


class LoyaltyDiscount(Discount):
    """A full loyalty card: the cheapest item is free."""

    code = "LOYALTY"

    def amount_off(self, menu_items, subtotal):
        return min(item.price for item in menu_items)


ALL_DISCOUNTS = [StaffDiscount(), HappyHourDiscount(), LoyaltyDiscount()]
