import pytest
from langgraph.errors import GraphRecursionError

from cafe.baking import build


@pytest.mark.parametrize(("wanted", "baked"), [(5, 5), (12, 15)])
def test_baking_stops_when_there_are_enough(wanted, baked):
    assert build().invoke({"wanted": wanted, "baked": 0}, {"recursion_limit": 8})["baked"] == baked


def test_the_limit_stops_a_loop_that_needs_too_long():
    with pytest.raises(GraphRecursionError):
        build().invoke({"wanted": 1000, "baked": 0}, {"recursion_limit": 8})
