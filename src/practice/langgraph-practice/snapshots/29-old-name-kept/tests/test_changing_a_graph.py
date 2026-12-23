from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import Command

from cafe import shop
from cafe.agent import build
from cafe.saving import checkpointer, thread

SAM = thread("sam")


def test_a_refund_paused_before_the_rename_can_still_be_approved():
    agent = build(InMemorySaver())
    agent.invoke({"messages": ["My flat white on order O-1001 was cold. Can I have my money back?"]}, SAM)
    # Move the pause to where the old version of the graph left it.
    before = next(c for c in agent.get_state_history(SAM) if c.next == ("model",))
    asked = agent.get_state(SAM).values["messages"][-1]
    old = agent.update_state(before.config, Command(update={"messages": [asked]}, goto="ask_person"), as_node="recall")
    agent.invoke(None, old)
    assert "ask_person" in agent.get_state(SAM).next
    agent.invoke(Command(resume={"type": "approve"}), SAM)
    assert "refunded £3.20 on O-1001" in shop.current.till


def test_deleting_a_thread_deletes_every_checkpoint():
    saved = checkpointer()
    build(saved).invoke({"messages": ["What's my name?"]}, SAM)
    saved.delete_thread("sam")
    assert list(saved.list(SAM)) == []
