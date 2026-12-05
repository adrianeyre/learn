"""The domain layer's rules can be tested on their own, with no web server and no database."""

from cafe.domain.models import LoyaltyCard, MenuItem, Order, money

LATTE = MenuItem("latte", "Latte", 320, "drink", {"milk_ml": 250, "coffee_g": 18, "croissants": 0})
CROISSANT = MenuItem("croissant", "Croissant", 260, "food", {"milk_ml": 0, "coffee_g": 0, "croissants": 1})


def test_an_order_adds_up_its_items_and_counts_its_drinks():
    order = Order("C42", [LATTE, CROISSANT, LATTE])
    assert (money(order.total_pence), order.drinks) == ("£9.00", 2)


def test_every_eighth_stamp_becomes_a_free_drink():
    card = LoyaltyCard("C7", stamps=6)
    card.add_stamps(3)
    assert (card.stamps, card.free_drinks) == (1, 1)
