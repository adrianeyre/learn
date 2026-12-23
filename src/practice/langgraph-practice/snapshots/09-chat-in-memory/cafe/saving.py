"""Lesson 5: where conversations are saved."""

from langgraph.checkpoint.memory import InMemorySaver


def checkpointer():
    """Keeps every checkpoint in this program's memory, so they're gone when it stops."""
    return InMemorySaver()


def thread(name: str) -> dict:
    """The config that says which conversation a run belongs to."""
    return {"configurable": {"thread_id": name}}
