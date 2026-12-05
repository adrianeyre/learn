"""Lesson 5: plan first, then act, and re-plan when a step fails."""

from cafe import planner
from cafe.responses import PARTY
from cafe.shop import Shop
from helpers import quiet, tools_called


def test_acting_step_by_step_leaves_the_party_half_done():
    agent = quiet()
    result = agent.run(PARTY)
    assert tools_called(result).count("place_order") == 2
    assert not any(time == "13:00" for _, time in agent.shop.bookings)


def test_planning_first_checks_everything_before_changing_anything():
    lines = []
    shop = Shop()
    answer = planner.plan_and_act(PARTY, shop, show=lines.append)
    assert lines[0] == "Plan (6 steps):"
    assert any("✗ lemon cake: left is 3" in line for line in lines)
    assert "Re-plan (4 steps):" in lines
    assert shop.bookings[("T6", "13:00")] == "Party"
    assert len(shop.orders) == 3  # one party order, after every check passed
    assert "chocolate cake" in answer
