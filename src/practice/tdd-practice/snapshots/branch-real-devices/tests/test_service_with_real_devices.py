from loyalty.devices import CardReader, TextMessages
from loyalty.service import LoyaltyService


def test_a_purchase_stamps_the_tapped_card():
    # The café has no card store yet, so there's nothing real to pass in.
    service = LoyaltyService(CardReader(), None, TextMessages())

    card = service.record_purchase(drinks=2)

    assert card.stamps == 2
