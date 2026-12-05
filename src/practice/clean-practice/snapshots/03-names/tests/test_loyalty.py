from cafe import loyalty


def setup_function():
    loyalty.cards.clear()


def test_a_new_card_has_no_stamps():
    card = loyalty.new_card("LC-0001", "Sam")
    assert (card.stamps, card.free_drinks) == (0, 0)


def test_each_drink_earns_a_stamp():
    card = loyalty.new_card("LC-0001", "Sam")
    loyalty.add_stamps(card, {"latte": 2, "tea": 1})
    assert card.stamps == 3


def test_food_earns_no_stamps():
    card = loyalty.new_card("LC-0001", "Sam")
    loyalty.add_stamps(card, {"scone": 2, "toastie": 1})
    assert card.stamps == 0


def test_ten_stamps_earn_a_free_drink():
    card = loyalty.new_card("LC-0001", "Sam")
    card.stamps = 8
    loyalty.add_stamps(card, {"flat white": 3})
    assert (card.stamps, card.free_drinks) == (1, 1)


def test_redeeming_uses_up_a_free_drink():
    card = loyalty.new_card("LC-0001", "Sam")
    card.free_drinks = 1
    assert loyalty.redeem_free_drink(card) is True
    assert card.free_drinks == 0


def test_redeeming_with_no_free_drinks_does_nothing():
    card = loyalty.new_card("LC-0001", "Sam")
    assert loyalty.redeem_free_drink(card) is False
    assert card.free_drinks == 0


def test_find_card_returns_the_card_or_none():
    card = loyalty.new_card("LC-0001", "Sam")
    assert loyalty.find_card("LC-0001") is card
    assert loyalty.find_card("LC-9999") is None
