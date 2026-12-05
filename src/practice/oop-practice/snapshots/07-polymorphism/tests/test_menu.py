import pytest

from cafe.menu import Drink, Food, GiftCard, MenuItem, find_item


def test_finds_an_item_by_name():
    latte = find_item("latte")
    assert (latte.name, latte.price) == ("latte", 320)


def test_every_item_is_its_own_object():
    assert find_item("latte") is not find_item("tea")
    assert find_item("latte") is find_item("latte")


def test_an_unknown_item_is_an_error():
    with pytest.raises(KeyError):
        find_item("mocha")


def test_a_price_cannot_be_negative():
    with pytest.raises(ValueError, match="a price can't be negative: -50"):
        Drink("latte", -50)


def test_a_price_cannot_be_changed_to_a_negative_one():
    scone = Food("scone", 250)
    with pytest.raises(ValueError):
        scone.price = -50
    assert scone.price == 250


def test_drinks_and_food_are_menu_items():
    assert isinstance(find_item("latte"), Drink)
    assert isinstance(find_item("scone"), Food)
    assert isinstance(find_item("latte"), MenuItem)


def test_a_large_drink_costs_50p_more():
    large = Drink("latte", 320, size="large")
    assert (large.unit_price(), large.label()) == (370, "Large latte")


def test_a_drink_is_regular_or_large():
    with pytest.raises(ValueError):
        Drink("latte", 320, size="huge")


def test_day_old_food_is_half_price():
    scone = Food("scone", 250, day_old=True)
    assert (scone.unit_price(), scone.label()) == (125, "Scone (day-old)")


def test_a_gift_card_is_not_a_menu_item_but_can_be_sold_like_one():
    gift_card = find_item("gift-card")
    assert not isinstance(gift_card, MenuItem)
    assert (gift_card.label(), gift_card.unit_price(), gift_card.vat_in(1000)) == ("Gift card", 1000, 0.0)


def test_every_item_works_out_its_own_vat():
    assert Drink("latte", 320).vat_in(600) == 100
    assert Food("scone", 250).vat_in(600) == 100
    assert GiftCard(1000).vat_in(600) == 0
