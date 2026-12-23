"""Lesson 6: a person's decision, which resumes a paused conversation from any program that can open the checkpoints."""

from langgraph.types import Command

from cafe import shop
from cafe.agent import build
from cafe.saving import checkpointer, thread
from cafe.show import show_update


def requests(agent, config: dict) -> list[dict]:
    """What the conversation is waiting for: whatever `ask_person` gave to `interrupt()`."""
    return [request for pause in agent.get_state(config).interrupts for request in pause.value]


def decide(name: str, decision: dict) -> int:
    shop.open_saved()
    agent = build(checkpointer())
    if not requests(agent, thread(name)):
        print("Nothing is waiting.")
        return 1
    for update in agent.stream(Command(resume=decision), thread(name), stream_mode="updates"):
        show_update(update)
    return 0
