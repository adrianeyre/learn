import pytest
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import Command

from cafe import shop
from cafe.agent import build, build_ready_made
from cafe.saving import thread

LATE = {"messages": ["Our toasties on order O-1042 never came. Can I have the £34 back?"]}


@pytest.fixture
def paused():
    agent = build(InMemorySaver())
    agent.invoke(LATE, thread("sam"))
    return agent


def resume(agent, **decision):
    return agent.invoke(Command(resume=decision), thread("sam"))["messages"][-1].text


def refunds():
    return [line for line in shop.current.till if line.startswith("refunded")]


def test_a_refund_waits_for_a_person(paused):
    assert paused.get_state(thread("sam")).next == ("manager_decides",)
    assert refunds() == []


def test_yes_gives_the_money_back(paused):
    assert "on its way back" in resume(paused, type="approve")
    assert refunds() == ["refunded £34.00 on O-1042"]


def test_a_person_can_change_the_amount(paused):
    resume(paused, type="edit", changes={"amount_pence": 160})
    assert refunds() == ["refunded £1.60 on O-1042"]


@pytest.mark.parametrize("answer", ["reject", "maybe"])
def test_anything_but_yes_means_no(paused, answer):
    assert "can't give you a refund" in resume(paused, type=answer)
    assert refunds() == []


def test_the_ready_made_agent_waits_too():
    agent = build_ready_made(InMemorySaver())
    agent.invoke(LATE, thread("sam"))
    assert agent.get_state(thread("sam")).interrupts
    assert refunds() == []
    agent.invoke(Command(resume={"decisions": [{"type": "approve"}]}), thread("sam"))
    assert refunds() == ["refunded £34.00 on O-1042"]


def test_the_slip_is_printed_once_and_only_after_a_yes(paused):
    assert shop.current.till == []
    resume(paused, type="approve")
    assert shop.current.till == ["printed a refund slip for O-1042", "refunded £34.00 on O-1042"]
