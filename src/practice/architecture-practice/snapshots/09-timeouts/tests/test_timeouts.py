"""A slow Loyalty service can't hold up the till for long, and a retry never adds stamps twice."""

import time

import pytest

from cafe.app import start
from cafe.loyalty import client
from conftest import Client


@pytest.fixture
def slow_loyalty(tmp_path, monkeypatch):
    monkeypatch.setattr(client, "TIMEOUT", 0.2)
    monkeypatch.setattr(client, "RETRY_WAITS", [0.05, 0.1])
    running = start(tmp_path, slow={"loyalty": 0.5})
    yield running
    running.stop()


def test_a_slow_loyalty_service_times_out_and_the_order_is_still_placed(slow_loyalty):
    began = time.monotonic()
    status, order = Client(slow_loyalty.url).post("/orders", {"customer": "C42", "items": ["latte"]})
    assert (status, order["stamps"]) == (201, "pending")
    assert time.monotonic() - began < 1.5


def test_retries_never_add_the_same_orders_stamps_twice(slow_loyalty):
    Client(slow_loyalty.url).post("/orders", {"customer": "C42", "items": ["latte"]})
    time.sleep(1.5)  # every attempt has now reached Loyalty, however slowly
    assert Client(slow_loyalty.services["loyalty"].url).get("/loyalty/C42")[1]["stamps"] == 1
