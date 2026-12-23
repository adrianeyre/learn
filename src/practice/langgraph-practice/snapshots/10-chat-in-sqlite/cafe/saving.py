"""Where conversations are saved (Lesson 5)."""

import sqlite3

from langgraph.checkpoint.sqlite import SqliteSaver

from cafe.shop import VAR


def checkpointer() -> SqliteSaver:
    """Keeps every checkpoint in a file, var/cafe.db, so they're still there when the program runs again."""
    VAR.mkdir(exist_ok=True)
    return SqliteSaver(sqlite3.connect(VAR / "cafe.db", check_same_thread=False))


def thread(name: str) -> dict:
    """The config that says which conversation a run belongs to."""
    return {"configurable": {"thread_id": name}}
