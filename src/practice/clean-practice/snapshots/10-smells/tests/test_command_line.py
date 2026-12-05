import pytest

from cafe.__main__ import parse_order
from cafe.errors import CafeError


def test_an_item_on_its_own_means_one_of_it():
    assert parse_order(["latte=2", "scone"]) == {"latte": 2, "scone": 1}


def test_the_same_item_twice_is_added_up():
    assert parse_order(["latte", "latte=2"]) == {"latte": 3}


def test_how_many_must_be_a_whole_number():
    with pytest.raises(CafeError, match="latte=two: how many must be a whole number"):
        parse_order(["latte=two"])


def test_you_must_order_at_least_one():
    with pytest.raises(CafeError, match="latte=0: order at least one latte"):
        parse_order(["latte=0"])
