import pytest

from cafe.app import build_cafe
from cafe.messages import PlaceOrder


def order(cafe, *items, customer=None):
    return cafe["bus"].send(PlaceOrder(items, customer))


def test_an_order_is_made_counted_and_earns_points():
    cafe = build_cafe()
    placed = order(cafe, "latte", "scone", customer="Ali")
    assert placed.total == 600
    assert cafe["kitchen"].made == [1]
    assert cafe["stock"].left["milk"] == 9
    assert cafe["loyalty"].points("Ali") == 12
    assert cafe["screen"].showing == {1: "ready"}


def test_something_not_on_the_menu_is_refused():
    with pytest.raises(ValueError, match="pizza is not on the menu"):
        order(build_cafe(), "pizza")


def test_order_ids_count_up():
    cafe = build_cafe()
    assert [order(cafe, "tea").order_id for _ in range(3)] == [1, 2, 3]


def test_a_part_that_is_down_does_not_stop_the_order():
    cafe = build_cafe()
    cafe["loyalty"].down = True
    order(cafe, "latte", customer="Ali")
    assert cafe["kitchen"].made == [1]
    assert cafe["loyalty"].points("Ali") == 6  # still right: points come from the events, not the handler


def test_the_order_still_works_when_the_till_cannot_be_asked():
    cafe = build_cafe()
    cafe["till"].down = True
    order(cafe, "latte", customer="Ali")
    assert cafe["kitchen"].made == [1]
    assert cafe["loyalty"].points("Ali") == 6
