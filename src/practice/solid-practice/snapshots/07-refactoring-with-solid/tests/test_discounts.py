from cafe.discounts import LoyaltyDiscount
from cafe.menu import Menu


def test_a_full_loyalty_card_makes_the_cheapest_item_free():
    menu = Menu()
    items = [menu.find("latte"), menu.find("scone")]
    assert LoyaltyDiscount().amount_off(items, 540) == 220
