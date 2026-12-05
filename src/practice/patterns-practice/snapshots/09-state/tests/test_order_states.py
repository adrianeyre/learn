import pytest

from cafe.order_states import Brewing, Cancelled, Collected, OrderError, Placed, Ready


@pytest.mark.parametrize("state", [Placed(), Brewing(), Ready(), Collected(), Cancelled()])
def test_every_stage_has_a_name_and_its_own_buttons(state):
    assert state.name
    assert isinstance(state.buttons, list)


def test_finished_orders_light_no_buttons():
    assert Collected().buttons == []
    assert Cancelled().buttons == []


def test_a_stage_refuses_anything_it_does_not_allow():
    with pytest.raises(OrderError, match="can't start brewing an order that is collected"):
        Collected().start_brewing(order=None)
