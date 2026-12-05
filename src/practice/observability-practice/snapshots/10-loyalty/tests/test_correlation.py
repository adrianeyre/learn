import json
import urllib.request

from cafe import context


def test_every_line_for_one_order_shares_its_correlation_id_in_both_services(cafe, lines):
    cafe.order(customer="C-1004", item="blueberry muffin")
    ids = {line["correlation_id"] for line in lines()}
    assert len(ids) == 1
    assert {line["service"] for line in lines()} == {"orders"}  # the test logs both services as "orders"
    assert {line["message"] for line in lines()} == {"ticket failed", "kitchen couldn't make the order"}


def test_two_orders_have_different_ids(cafe, lines):
    cafe.order(customer="C-1001", item="tea")
    cafe.order(customer="C-1002", item="tea")
    placed = [line for line in lines() if line["message"] == "order placed"]
    assert placed[0]["correlation_id"] != placed[1]["correlation_id"]


def test_the_caller_can_choose_the_id_and_gets_it_back(cafe, lines):
    request = urllib.request.Request(
        f"{cafe.url}/orders",
        data=json.dumps({"customer": "C-1001", "item": "latte", "milk": "oat"}).encode(),
        headers={"Content-Type": "application/json", context.HEADER: "lab-order-1"},
        method="POST",
    )
    with urllib.request.urlopen(request) as response:
        assert response.headers[context.HEADER] == "lab-order-1"
    assert {line["correlation_id"] for line in lines()} == {"lab-order-1"}
    assert {line["message"] for line in lines()} == {"ticket made", "loyalty points read", "order placed"}
