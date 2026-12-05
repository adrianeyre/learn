import pytest

from cafe.app import build_cafe


def test_an_order_is_made_counted_and_earns_points():
    cafe = build_cafe()
    order = cafe["till"].place_order(["latte", "scone"], "Ali")
    assert order.total == 600
    assert cafe["kitchen"].made == [1]
    assert cafe["stock"].left["milk"] == 9
    assert cafe["loyalty"].points == {"Ali": 12}


def test_something_not_on_the_menu_is_refused():
    with pytest.raises(ValueError, match="pizza is not on the menu"):
        build_cafe()["till"].place_order(["pizza"])


def test_order_ids_count_up():
    till = build_cafe()["till"]
    assert [till.place_order(["tea"]).order_id for _ in range(3)] == [1, 2, 3]


def test_a_part_that_is_down_does_not_stop_the_order():
    cafe = build_cafe()
    cafe["loyalty"].down = True
    cafe["till"].place_order(["latte"], "Ali")
    assert cafe["kitchen"].made == [1]
    assert cafe["loyalty"].points == {}
