"""Lesson 14: does the agent take the right path? These tests check the route and the tools, not only the words."""

import pytest
from langchain_core.messages import AIMessage
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END
from langgraph.types import Command

from cafe import shop
from cafe.agent import build, next_step
from cafe.saving import thread

HERE = thread("test")


@pytest.fixture
def agent():
    """A new graph with a new, empty checkpointer, so no test can see another's conversation."""
    return build(InMemorySaver())


def asks_for(tool, **args):
    return AIMessage("", tool_calls=[{"name": tool, "args": args, "id": "call_1"}])


# A routing function is a plain function: give it a state and look at what it returns.
def test_an_answer_ends_the_run():
    assert next_step({"messages": [AIMessage("Hello!")]}) == END


def test_an_ordinary_tool_runs_straight_away():
    assert next_step({"messages": [asks_for("check_stock", item="tea")]}) == "tools"


@pytest.mark.parametrize("pence", [1, 320, 3400])
def test_every_refund_goes_to_a_person(pence):
    assert next_step({"messages": [asks_for("refund_order", order_id="O-1042", amount_pence=pence)]}) == "manager_decides"


# The whole graph: which nodes ran, and which tools?
def test_a_stock_question_takes_the_short_path(agent):
    start = {"messages": ["Is there any lemon cake left?"]}
    path = [node for update in agent.stream(start, HERE, stream_mode="updates") for node in update]
    assert path == ["remember", "recall", "model", "tools", "model"]


# Start part-way: put the conversation in the state, say which node it came from, and carry on from there.
def test_a_refund_from_part_way_through_still_waits(agent):
    asked = asks_for("refund_order", order_id="O-1042", amount_pence=100, reason="cold")
    agent.update_state(HERE, {"messages": ["Can I have £1 back?", asked]}, as_node="model")
    agent.invoke(None, HERE)
    assert agent.get_state(HERE).next == ("manager_decides",)
    assert shop.current.till == []


def test_no_money_moves_until_a_person_says_yes(agent):
    agent.invoke({"messages": ["My flat white on order O-1001 was cold. Can I have my money back?"]}, HERE)
    assert shop.current.till == []
    agent.invoke(Command(resume={"type": "approve"}), HERE)
    assert shop.current.till == ["printed a refund slip for O-1001", "refunded £3.20 on O-1001"]
