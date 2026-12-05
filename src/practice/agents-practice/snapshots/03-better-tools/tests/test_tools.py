"""Lesson 3: tools a model can use correctly, with errors that help it recover, safe to call twice."""

from cafe import tools
from cafe.responses import BOOK_SAM, ORDER_SAM
from cafe.shop import Shop
from helpers import quiet, tools_called


def test_every_tool_has_a_clear_name_description_and_inputs():
    for tool in tools.TOOLS:
        assert "_" in tool.name and tool.name.islower()
        assert len(tool.description.split()) >= 6
        assert tool.parameters["type"] == "object"


def test_an_error_says_how_to_put_it_right():
    error = tools.run(Shop(), "book_table", {"name": "Sam", "people": 4, "time": "half past seven"})["error"]
    assert "HH:MM" in error and "19:30" in error


def test_the_agent_recovers_from_a_helpful_error():
    result = quiet().run(BOOK_SAM)
    assert tools_called(result) == ["book_table", "book_table"]
    assert "T4" in result.answer


def test_wrong_inputs_get_an_error_not_a_crash():
    assert tools.run(Shop(), "check_stock", {}) == {"error": "check_stock needs item"}
    assert "must be a integer" in tools.run(Shop(), "find_table", {"people": "four", "time": "19:30"})["error"]


def test_finding_a_table_doesnt_book_it():
    shop = Shop()
    tools.run(shop, "find_table", {"people": 4, "time": "19:30"})
    assert ("T4", "19:30") not in shop.bookings


def test_placing_an_order_twice_with_the_same_request_id_places_it_once():
    shop = Shop()
    args = {"customer": "Sam", "items": {"flat white": 2}, "request_id": "sam-0815"}
    first = tools.run(shop, "place_order", args)
    again = tools.run(shop, "place_order", args)
    assert again == {**first, "already_placed": True}
    assert shop.stock["flat white"] == 38


def test_a_retry_after_a_time_out_doesnt_order_twice():
    agent = quiet(flaky={"place_order"})
    result = agent.run(ORDER_SAM)
    assert tools_called(result) == ["place_order", "place_order"]
    assert len(agent.shop.orders) == 3  # the two the café already had, and Sam's
