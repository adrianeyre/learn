"""Lesson 1: an agent is a model, tools and a loop."""

from cafe.responses import LEMON, LEMON_AND_TABLE
from helpers import quiet, tools_called


def test_the_agent_uses_a_tool_then_answers():
    result = quiet().run(LEMON)
    assert result.stopped == "answered"
    assert tools_called(result) == ["stock"]
    assert "3 slices" in result.answer


def test_the_model_can_ask_for_two_tools_at_once():
    result = quiet().run(LEMON_AND_TABLE)
    assert tools_called(result) == ["stock", "tables"]
    assert "T4" in result.answer

