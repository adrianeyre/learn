import json
import logging


def test_each_log_line_is_one_json_object_with_its_fields(lines):
    logging.getLogger("cafe.orders").info("order placed", extra={"order_id": 7, "item": "latte"})
    [line] = lines()
    assert line["level"] == "INFO"
    assert line["service"] == "orders"
    assert line["message"] == "order placed"
    assert line["order_id"] == 7
    assert line["item"] == "latte"
    assert line["time"].endswith("Z")


def test_an_error_says_what_went_wrong_and_where(lines):
    try:
        {}["muffin"]
    except KeyError:
        logging.getLogger("cafe.kitchen").exception("ticket failed", extra={"order_id": 9})
    [line] = lines()
    assert line["level"] == "ERROR"
    assert line["error"] == "KeyError: 'muffin'"
    assert line["where"].startswith("tests/test_logs.py:")


def test_placing_orders_logs_what_happened(cafe, lines):
    cafe.order(customer="C-1001", item="latte", milk="oat")
    cafe.order(customer="C-1004", item="blueberry muffin")
    messages = [(line["service"], line["level"], line["message"]) for line in lines()]
    assert ("orders", "INFO", "order placed") in messages
    assert ("orders", "ERROR", "kitchen couldn't make the order") in messages


def test_the_kitchen_logs_why_a_ticket_failed(cafe, lines):
    cafe.order(customer="C-1004", item="blueberry muffin")
    [failed] = [line for line in lines() if line["message"] == "ticket failed"]
    assert failed["error"] == "KeyError: 'blueberry muffin'"
    assert failed["item"] == "blueberry muffin"
    assert failed["where"].startswith("cafe/kitchen.py:")


def test_card_numbers_never_reach_the_logs(cafe, lines):
    cafe.order(customer="C-1001", item="latte", card="4242 4242 4242 4242")
    cafe.order(customer="C-1001", item="pizza", card="4242 4242 4242 4242")
    assert lines()
    assert not any("4242 4242" in json.dumps(line) for line in lines())
