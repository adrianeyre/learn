from unittest.mock import Mock

from loyalty.card import LoyaltyCard
from loyalty.devices import CardReader, TextMessages
from loyalty.service import FREE_DRINK_MESSAGE, LoyaltyService, Purchase
from tests.fakes import InMemoryCardStore


def card_with_stamps(count):
    card = LoyaltyCard()
    for _ in range(count):
        card.buy_drink()
    return card


def make_service(card_id="card-42"):
    reader = Mock(spec=CardReader)  # a stub: it only returns what we tell it to
    reader.read_card_id.return_value = card_id
    store = InMemoryCardStore()  # a fake: a real, simpler card store
    messages = Mock(spec=TextMessages)  # a mock: we check how it was called
    return LoyaltyService(reader, store, messages), store, messages


def test_a_purchase_stamps_the_tapped_card():
    service, store, _ = make_service("card-42")

    service.record_purchase(drinks=2)

    assert store.load("card-42").stamps == 2


def test_earning_a_free_drink_sends_one_text():
    service, store, messages = make_service("card-42")
    store.save("card-42", card_with_stamps(7))

    service.record_purchase(drinks=1)

    messages.send.assert_called_once_with("card-42", FREE_DRINK_MESSAGE)


def test_no_text_is_sent_without_a_free_drink():
    service, _, messages = make_service()

    service.record_purchase(drinks=1)

    messages.send.assert_not_called()


def test_a_purchase_reports_what_the_till_should_show():
    service, store, _ = make_service("card-42")
    store.save("card-42", card_with_stamps(7))

    purchase = service.record_purchase(drinks=2)

    assert purchase == Purchase(stamps=1, free_drinks=1, earned_free_drink=True)
