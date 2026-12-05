"""Lessons 1 and 2: an agent is a model, tools and a loop, and the loop always stops."""

from cafe.responses import BIG_GROUP, LEMON, LEMON_AND_TABLE
from helpers import quiet, tools_called


def test_the_agent_uses_a_tool_then_answers():
    result = quiet().run(LEMON)
    assert result.stopped == "answered"
    assert tools_called(result) == ["check_stock"]
    assert "3 slices" in result.answer


def test_the_model_can_ask_for_two_tools_at_once():
    result = quiet().run(LEMON_AND_TABLE)
    assert tools_called(result) == ["check_stock", "find_table"]
    assert "T4" in result.answer


def test_the_loop_stops_at_the_step_limit():
    from cafe.guardrails import Limits

    result = quiet(limits=Limits(steps=3)).run("Wait until there are 8 slices of lemon cake, then order them for Sam")
    assert result.stopped == "step limit"
    assert result.steps == 3
    assert result.answer is None


def test_a_good_error_stops_the_agent_trying_again():
    result = quiet().run(BIG_GROUP)
    assert result.steps == 2
    assert "phone" in result.answer
