"""Loyalty runs as a service of its own. Ordering talks to it over the network."""

from cafe.app import build
from cafe.web import Running, make_handler
from conftest import Client


def test_each_service_answers_for_itself(running):
    for name in ("cafe", "loyalty"):
        assert Client(running.services[name].url).get("/health") == (200, {"status": "ok", "service": name})


def test_the_router_sends_loyalty_requests_to_the_loyalty_service(running):
    cafe = Client(running.url)
    cafe.post("/orders", {"customer": "C42", "items": ["latte"]})
    assert cafe.get("/loyalty/C42") == Client(running.services["loyalty"].url).get("/loyalty/C42")


def test_adding_stamps_is_only_reachable_inside_the_cafe(running):
    assert Client(running.url).post("/loyalty/C42/stamps", {"order_id": 1, "items": ["latte"]})[0] == 404


def test_when_loyalty_is_down_the_order_is_still_placed_and_its_stamps_wait(running):
    running.stop("loyalty")
    cafe = Client(running.url)
    status, order = cafe.post("/orders", {"customer": "C42", "items": ["latte"]})
    assert (status, order["stamps"]) == (201, "pending")
    assert running.ordering.orders.pending_stamps() == [{"order_id": 1, "customer": "C42", "items": ["latte"]}]


def test_pending_stamps_are_sent_once_loyalty_is_back(running):
    running.stop("loyalty")
    Client(running.url).post("/orders", {"customer": "C42", "items": ["latte", "espresso"]})
    routes, _ = build("loyalty", running.data_dir, {})
    loyalty = Running("loyalty", make_handler("loyalty", routes))
    running.ordering.loyalty.url = loyalty.url
    assert running.ordering.send_pending_stamps() == [(1, {"customer": "C42", "stamps": 2, "free_drinks": 0})]
    assert running.ordering.orders.pending_stamps() == []
    loyalty.stop()
