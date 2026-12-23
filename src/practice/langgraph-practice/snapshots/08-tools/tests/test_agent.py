import pytest

from cafe import shop
from cafe.agent import build, build_ready_made

BOTH = pytest.mark.parametrize("make", [build, build_ready_made])


def ask(agent, message):
    return agent.invoke({"messages": [message]})["messages"]


@BOTH
def test_it_checks_the_stock_before_answering(make):
    messages = ask(make(), "Is there any lemon cake left?")
    assert [m.type for m in messages] == ["human", "ai", "tool", "ai"]
    assert messages[2].text == "3 × lemon cake left"
    assert "3 slices" in messages[-1].text


@BOTH
def test_a_tool_that_fails_tells_the_model_why(make):
    messages = ask(make(), "Is there any unicorn cake left?")
    assert messages[2].status == "error"
    assert "we don't sell 'unicorn cake'" in messages[2].text
    assert "don't sell unicorn cake" in messages[-1].text


@BOTH
def test_it_goes_round_until_the_job_is_done(make):
    ask(make(), "Find a table for 4 at 19:00 and book it for Priya")
    assert shop.current.till == ["booked T4 at 19:00 for Priya"]
