"""Unit tests for the 'order placed' event format (no Kafka needed)."""

import random

from events.orders import CUSTOMERS, MENU, OrderPlaced, random_order


def test_an_order_survives_a_round_trip_through_bytes():
    order = random_order(random.Random(1))
    assert OrderPlaced.from_bytes(order.to_bytes()) == order


def test_orders_are_keyed_by_customer_so_they_stay_in_order():
    order = random_order(random.Random(2))
    assert order.key == order.customer.encode()
    assert order.customer in CUSTOMERS
    assert order.item in MENU
    assert 1 <= order.quantity <= 3


def test_orders_from_one_customer_all_share_that_key():
    orders = [random_order(random.Random(seed), customer="Ali") for seed in range(5)]
    assert {order.customer for order in orders} == {"Ali"}
    assert {order.key for order in orders} == {b"Ali"}
