import pytest
from langgraph.checkpoint.memory import InMemorySaver

from cafe import shop
from cafe.saving import thread
from cafe.takeaway import build
from cafe.time_travel import fork, history, replay

MEI = thread("mei")


@pytest.fixture
def ordered():
    graph = build(InMemorySaver())
    graph.invoke({"text": "4 teas"}, MEI)
    return graph


def test_history_shows_what_ran_next_oldest_first(ordered):
    steps = [checkpoint.next for checkpoint in history(ordered, MEI)]
    assert steps == [("__start__",), ("read_message",), ("price",), ("place_order",), ()]


def test_a_fork_changes_the_past_and_keeps_the_original(ordered):
    assert fork(ordered, MEI, 3, {"quantity": 2})["total"] == "£4.40"
    totals = [checkpoint.values.get("total") for checkpoint in history(ordered, MEI)]
    assert totals == [None, None, None, "£8.80", "£8.80", None, "£4.40", "£4.40"]


def test_replayed_steps_really_run_again(ordered):
    replay(ordered, MEI, 4)
    assert len(shop.current.till) == 2


def test_the_quantity_is_the_first_number():
    assert build().invoke({"text": "2 teas for table 4"})["quantity"] == 2
