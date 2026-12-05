from cafe import loyalty


def setup_function():
    loyalty.dict_cards.clear()


def test_a_new_card_has_no_stamps():
    card = loyalty.new("LC-0001", "Sam")
    assert (card.s, card.fd) == (0, 0)


def test_each_drink_earns_a_stamp():
    card = loyalty.new("LC-0001", "Sam")
    loyalty.stamp(card, {"latte": 2, "tea": 1})
    assert card.s == 3


def test_food_earns_no_stamps():
    card = loyalty.new("LC-0001", "Sam")
    loyalty.stamp(card, {"scone": 2, "toastie": 1})
    assert card.s == 0


def test_ten_stamps_earn_a_free_drink():
    card = loyalty.new("LC-0001", "Sam")
    card.s = 8
    loyalty.stamp(card, {"flat white": 3})
    assert (card.s, card.fd) == (1, 1)


def test_redeeming_uses_up_a_free_drink():
    card = loyalty.new("LC-0001", "Sam")
    card.fd = 1
    assert loyalty.useFD(card) is True
    assert card.fd == 0


def test_redeeming_with_no_free_drinks_does_nothing():
    card = loyalty.new("LC-0001", "Sam")
    assert loyalty.useFD(card) is False
    assert card.fd == 0


def test_find_returns_the_card_or_none():
    card = loyalty.new("LC-0001", "Sam")
    assert loyalty.find("LC-0001") is card
    assert loyalty.find("LC-9999") is None
