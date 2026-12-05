from datetime import date

from loyalty.card import LoyaltyCard
from loyalty.store import JsonCardStore
from tests.fakes import FakeClock


def test_a_card_that_was_never_saved_loads_empty(tmp_path):
    store = JsonCardStore(tmp_path / "cards.json")

    card = store.load("card-42")

    assert (card.stamps, card.rewards) == (0, 0)


def test_a_saved_card_loads_with_its_stamps_free_drinks_and_last_visit(tmp_path):
    clock = FakeClock(date(2026, 3, 2))
    card = LoyaltyCard(stamps=3, rewards=1, last_visit=date(2026, 3, 1), clock=clock)

    JsonCardStore(tmp_path / "cards.json", clock=clock).save("card-42", card)
    loaded = JsonCardStore(tmp_path / "cards.json", clock=clock).load("card-42")

    assert (loaded.stamps, loaded.rewards, loaded.last_visit) == (3, 1, date(2026, 3, 1))


def test_saving_one_card_keeps_the_others(tmp_path):
    store = JsonCardStore(tmp_path / "cards.json")
    store.save("card-1", LoyaltyCard(stamps=1))

    store.save("card-2", LoyaltyCard(stamps=2))

    assert store.load("card-1").stamps == 1
