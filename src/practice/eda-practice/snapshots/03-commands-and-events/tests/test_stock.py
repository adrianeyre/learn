import pytest

from cafe.app import build_cafe
from cafe.messages import RestockItem


def test_restocking_adds_to_what_is_left():
    cafe = build_cafe()
    cafe["bus"].send(RestockItem("milk", 5))
    assert cafe["stock"].left["milk"] == 15


def test_restocking_something_unknown_is_refused():
    with pytest.raises(ValueError, match="doesn't keep sugar"):
        build_cafe()["bus"].send(RestockItem("sugar", 1))
