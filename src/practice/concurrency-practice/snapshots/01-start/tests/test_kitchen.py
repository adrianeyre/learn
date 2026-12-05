import pytest

from kitchen import menu
from kitchen.barista import brew, make_drink
from kitchen.orders import Order, morning_rush
from kitchen.sales import pounds, till_total
from kitchen.stock import Stock


@pytest.fixture(autouse=True)
def quick_machine(monkeypatch):
    """Brew in a hundredth of the time, so the tests are quick."""
    monkeypatch.setattr(menu, "BREW_SECONDS", 0.002)


def test_the_morning_rush_is_one_of_each_drink_but_cold_brew():
    assert [order.drink for order in morning_rush()] == [
        "latte",
        "flat white",
        "cappuccino",
        "tea",
        "mocha",
        "hot chocolate",
    ]
    assert [order.number for order in morning_rush(8)] == [1, 2, 3, 4, 5, 6, 7, 8]


def test_brewing_says_which_order_is_ready():
    assert brew(Order(3, "tea")) == "order 3: tea"


def test_the_kitchen_refuses_a_drink_it_doesnt_make():
    with pytest.raises(ValueError, match="order 7: we don't make milkshake"):
        brew(Order(7, "milkshake"))


def test_making_a_drink_takes_milk_from_the_stock():
    stock = Stock({"milk": 20}, pour_seconds=0)
    make_drink(Order(1, "latte"), stock)
    make_drink(Order(2, "mocha"), stock)
    assert stock.left("milk") == 18


def test_a_till_adds_up_the_same_every_time():
    assert till_total(1, sales=3) == till_total(1, sales=3) == 1299
    assert pounds(41_936_066_40) == "£41,936,066.40"
