from pytest import approx

from cafe.system import System


def test_an_order_adds_up_its_products():
    system = System()

    total = system.process("C42", ["latte", "croissant"])

    assert total == approx(5.80)


def test_every_drink_earns_a_point():
    system = System()

    system.process("C42", ["latte", "tea", "croissant"])

    assert system.points["C42"] == 2


def test_eight_points_earn_a_free_drink():
    system = System()

    system.process("C42", ["tea"] * 8)

    assert (system.points["C42"], system.free["C42"]) == (0, 1)


def test_running_low_orders_more_from_the_supplier():
    system = System()

    system.process("C42", ["croissant"])

    assert system.pending == [{"item": "croissant", "amount": 12}]
