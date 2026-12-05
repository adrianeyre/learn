from unittest.mock import Mock

from loyalty.service import LoyaltyService, Purchase
from loyalty.till import Till


def make_till(purchase):
    service = Mock(spec=LoyaltyService)  # the layer below, not built yet: a mock stands in
    service.record_purchase.return_value = purchase
    return Till(service), service


def test_the_till_records_the_drinks_sold():
    till, service = make_till(Purchase(stamps=2, free_drinks=0, earned_free_drink=False))

    till.sell(drinks=2)

    service.record_purchase.assert_called_once_with(2)


def test_the_screen_shows_stamps_and_free_drinks():
    till, _ = make_till(Purchase(stamps=3, free_drinks=1, earned_free_drink=False))

    screen = till.sell(drinks=1)

    assert screen == ["Stamps: 3 of 8", "Free drinks: 1"]


def test_the_screen_celebrates_a_new_free_drink():
    till, _ = make_till(Purchase(stamps=0, free_drinks=1, earned_free_drink=True))

    screen = till.sell(drinks=1)

    assert screen[-1] == "Free drink earned!"
