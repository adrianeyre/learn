import pytest

from cafe.orders import FALLBACK, describe, take_order
from cafe.validate import validate_order


def test_reads_an_order():
    result = take_order("Two oat flat whites and a muffin, please")
    assert result.order == {
        "items": [{"name": "flat white", "quantity": 2, "milk": "oat"}, {"name": "muffin", "quantity": 1, "milk": None}],
        "unavailable": [],
    }
    assert describe(result).splitlines()[-1] == "Total                              £9.20"


def test_repairs_an_unknown_item_once():
    result = take_order("A large unicorn frappe and two scones")
    assert result.attempts == 2
    assert result.order["unavailable"] == ["large unicorn frappe"]


def test_falls_back_when_the_repair_fails_too():
    result = take_order("Fifty lattes for the office, please")
    assert result.order is None
    assert describe(result) == FALLBACK


@pytest.mark.parametrize(
    "order, problem",
    [
        ([], "the order must be a JSON object"),
        ({"items": [{"name": "bagel", "quantity": 1, "milk": None}], "unavailable": []}, "'bagel' is not on the menu"),
        ({"items": [{"name": "tea", "quantity": "two", "milk": None}], "unavailable": []}, "is not a whole number"),
        ({"items": [{"name": "tea", "quantity": True, "milk": None}], "unavailable": []}, "is not a whole number"),
        ({"items": [{"name": "tea", "quantity": 0, "milk": None}], "unavailable": []}, "not between 1 and 10"),
        ({"items": [{"name": "latte", "quantity": 1, "milk": "goat"}], "unavailable": []}, "must be one of"),
        ({"items": [{"name": "scone", "quantity": 1, "milk": "oat"}], "unavailable": []}, "doesn't take milk"),
        ({"items": []}, 'exactly two fields'),
    ],
)
def test_validation_finds_each_problem(order, problem):
    assert any(problem in p for p in validate_order(order))


def test_a_good_order_has_no_problems():
    assert validate_order({"items": [{"name": "latte", "quantity": 2, "milk": "oat"}], "unavailable": ["bagel"]}) == []
