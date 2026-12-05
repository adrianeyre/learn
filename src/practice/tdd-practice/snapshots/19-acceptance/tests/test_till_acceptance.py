"""Acceptance test: the whole till, from the screen inwards. Only the devices are swapped for doubles."""

from unittest.mock import Mock

from loyalty.card import LoyaltyCard
from loyalty.devices import CardReader, TextMessages
from loyalty.service import LoyaltyService
from loyalty.till import Till
from tests.fakes import InMemoryCardStore


def test_the_eighth_stamp_shows_a_free_drink_on_the_till_screen():
    reader = Mock(spec=CardReader)
    reader.read_card_id.return_value = "card-42"
    store = InMemoryCardStore()
    store.save("card-42", LoyaltyCard(stamps=7))
    till = Till(LoyaltyService(reader, store, Mock(spec=TextMessages)))

    screen = till.sell(drinks=1)

    assert screen == ["Stamps: 0 of 8", "Free drinks: 1", "Free drink earned!"]
