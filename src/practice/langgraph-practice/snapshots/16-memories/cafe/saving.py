"""Where conversations are saved (Lesson 5), and where memories about customers are kept (Lesson 8)."""

import sqlite3

from langgraph.checkpoint.sqlite import SqliteSaver
from langgraph.store.sqlite import SqliteStore

from cafe.shop import VAR


def checkpointer() -> SqliteSaver:
    """Keeps every checkpoint in a file, var/cafe.db, so they're still there when the program runs again."""
    VAR.mkdir(exist_ok=True)
    return SqliteSaver(sqlite3.connect(VAR / "cafe.db", check_same_thread=False))


def store() -> SqliteStore:
    """Keeps memories that belong to a customer, not to one conversation, in var/memories.db."""
    VAR.mkdir(exist_ok=True)
    memories = SqliteStore(sqlite3.connect(VAR / "memories.db", check_same_thread=False, isolation_level=None))
    memories.setup()  # makes the tables the first time
    return memories


def thread(name: str) -> dict:
    """The config that says which conversation a run belongs to."""
    return {"configurable": {"thread_id": name}}
