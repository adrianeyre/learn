"""Loyalty runs as a service of its own. Ordering talks to it over the network."""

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


def test_when_loyalty_is_down_the_till_shows_an_error_but_the_order_was_saved(running):
    running.stop("loyalty")
    cafe = Client(running.url)
    assert cafe.post("/orders", {"customer": "C42", "items": ["latte"]}) == (502, {"error": "loyalty is unavailable"})
    assert cafe.get("/orders/1")[0] == 200
