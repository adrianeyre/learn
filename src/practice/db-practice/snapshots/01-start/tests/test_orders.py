from cafe.orders import order_total, orders_for_customer, place_order
from cafe.stock import on_hand


def test_a_customers_orders_come_newest_first(db):
    assert orders_for_customer(db, 1) == [
        (24, "2026-04-25 10:15"),
        (17, "2026-04-22 08:05"),
        (12, "2026-04-20 08:02"),
        (6, "2026-04-15 15:10"),
        (1, "2026-04-13 08:05"),
    ]


def test_an_orders_total_adds_up_its_lines(db):
    assert order_total(db, 14) == 2 * 280 + 2 * 450


def test_placing_an_order_adds_it_and_takes_the_items_off_the_stock(db):
    order_id = place_order(db, 8, {"Latte": 2, "Croissant": 1}, "2026-04-27 08:00")
    assert order_id == 28
    assert order_total(db, order_id) == 2 * 280 + 250
    assert on_hand(db, "Croissant") == 11
