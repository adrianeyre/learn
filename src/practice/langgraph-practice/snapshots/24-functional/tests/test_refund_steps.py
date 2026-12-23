import pytest
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import Command

from cafe import shop
from cafe.refund_steps import build
from cafe.saving import thread

SAM = thread("sam")


@pytest.fixture
def paused():
    refund = build(InMemorySaver())
    refund.invoke({"customer": "Sam", "order_id": "O-1001"}, SAM)
    return refund


def test_it_pauses_for_a_person_before_paying(paused):
    assert paused.get_state(SAM).interrupts[0].value == "Refund £3.20 to Sam? Orders: 1, refunds: 0"
    assert shop.current.till == []


def test_finished_tasks_are_not_run_again(paused, capsys):
    capsys.readouterr()
    assert paused.invoke(Command(resume="yes"), SAM) == "Refunded £3.20."
    assert capsys.readouterr().out == "  task: pay_back\n"


def test_the_next_run_knows_the_previous_result(paused):
    paused.invoke(Command(resume="yes"), SAM)
    paused.invoke({"customer": "Sam", "order_id": "O-1042"}, SAM)
    assert "refunds: 1" in paused.get_state(SAM).interrupts[0].value


def test_no_means_no(paused):
    assert paused.invoke(Command(resume="no"), SAM) == "No refund this time."
    assert shop.current.till == []
