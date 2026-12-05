import time

import pytest

from cafe.orders import parse_order
from cafe.till import checkout


def order(*items, at="2026-05-01T10:00:00+00:00", **extra):
    """An order with one of each item, taken at 11:00 café time unless `at` says otherwise."""
    return parse_order({"number": 1, "placed_at": at, "lines": [{"item": item, "qty": 1} for item in items]} | extra)


def test_a_simple_bill():
    bill = checkout(order("Flat White", "Brownie"))
    assert bill.subtotal == 610
    assert bill.discounts == 0
    assert bill.total == 610


def test_meal_deal_for_a_coffee_and_a_pastry():
    assert checkout(order("Latte", "Croissant")).meal_deal == 50


def test_meal_deal_for_two_pairs():
    assert checkout(order("Latte", "Americano", "Croissant", "Cinnamon Bun")).meal_deal == 100


def test_no_meal_deal_with_cake():
    assert checkout(order("Latte", "Brownie")).meal_deal == 0


def test_happy_hour_takes_30_percent_off_drinks():
    bill = checkout(order("Flat White", "Brownie", at="2026-05-01T14:30:00+00:00"))  # 15:30 café time
    assert bill.happy_hour == 96
    assert bill.total == 514


def test_no_happy_hour_at_lunchtime():
    assert checkout(order("Flat White", at="2026-05-01T11:30:00+00:00")).happy_hour == 0


def test_voucher_comes_off_after_the_meal_deal():
    bill = checkout(order("Latte", "Croissant", voucher="STUDENT10"))
    assert bill.voucher == 53
    assert bill.total == 477


@pytest.fixture
def computer_in(monkeypatch):
    """Pretend the computer's clock is set to another time zone, as a server's often is."""

    def set_zone(zone):
        monkeypatch.setenv("TZ", zone)
        time.tzset()

    yield set_zone
    monkeypatch.undo()
    time.tzset()


@pytest.mark.parametrize("zone", ["UTC", "Europe/London", "America/New_York", "Asia/Tokyo"])
def test_happy_hour_is_in_cafe_time_wherever_the_computer_is(computer_in, zone):
    computer_in(zone)
    assert checkout(order("Flat White", at="2026-05-01T14:30:00+00:00")).happy_hour == 96


def test_happy_hour_rounds_down_to_the_penny():
    assert checkout(order("Latte", at="2026-05-01T14:30:00+00:00")).happy_hour == 99
