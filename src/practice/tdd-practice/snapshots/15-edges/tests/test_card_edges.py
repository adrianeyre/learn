from datetime import date

from loyalty.card import LoyaltyCard
from tests.fakes import FakeClock


def test_stamps_last_for_90_days():
    clock = FakeClock(date(2026, 3, 2))
    card = LoyaltyCard(clock=clock)
    card.buy_drink()

    clock.advance(days=90)

    assert card.stamps == 1


def test_stamps_expire_91_days_after_the_last_visit():
    clock = FakeClock(date(2026, 3, 2))
    card = LoyaltyCard(clock=clock)
    card.buy_drink()

    clock.advance(days=91)

    assert card.stamps == 0


def test_free_drinks_never_expire():
    clock = FakeClock(date(2026, 3, 2))
    card = LoyaltyCard(stamps=7, clock=clock)
    card.buy_drink()

    clock.advance(days=365)

    assert card.rewards == 1


def test_a_lucky_roll_gives_a_bonus_stamp():
    card = LoyaltyCard(luck=lambda: 0.05)

    card.buy_drink()

    assert card.stamps == 2


def test_an_unlucky_roll_gives_one_stamp():
    card = LoyaltyCard(luck=lambda: 0.5)

    card.buy_drink()

    assert card.stamps == 1


def test_a_lucky_stamp_can_complete_a_free_drink():
    card = LoyaltyCard(stamps=7, luck=lambda: 0.05)

    card.buy_drink()

    assert (card.stamps, card.rewards) == (1, 1)
