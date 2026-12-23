"""Lesson 8: what the café remembers about a customer from one conversation to the next.

A memory lives in a store under a namespace, like a folder: ("customers", "sam", "preferences"). Every read and write
goes through `folder()`, so one customer's memories can't be reached from another's conversation.
"""

import re
from dataclasses import dataclass

from langgraph.graph import MessagesState
from langgraph.runtime import Runtime
from langgraph.store.base import BaseStore

CARD_NUMBER = re.compile(r"\b(?:\d[ -]?){12,18}\d\b")


@dataclass
class Customer:
    """Who this run is for. The app fills it in when they sign in; the model never chooses it."""

    name: str = ""  # nobody has signed in


class Conversation(MessagesState):
    preferences: list[str]


def folder(name: str) -> tuple[str, str, str]:
    return ("customers", name.lower(), "preferences")


def signed_in(runtime: Runtime[Customer]) -> bool:
    return bool(runtime.context and runtime.context.name)


def worth_keeping(text: str) -> bool:
    """Only what the customer asks us to remember, and never a card number."""
    return "remember" in text.lower() and not CARD_NUMBER.search(text)


def remember(state: Conversation, runtime: Runtime[Customer]) -> None:
    """A node that writes to the store, if there's something to keep."""
    text = state["messages"][-1].text
    if signed_in(runtime) and worth_keeping(text):
        fact = text.split(". ")[0]  # "I always have oat milk. Please remember that." → "I always have oat milk"
        runtime.store.put(folder(runtime.context.name), fact.lower(), {"text": fact})


def recall(state: Conversation, runtime: Runtime[Customer]) -> dict:
    """A node that reads this customer's memories into the state, for the model to use."""
    return {"preferences": preferences(runtime.store, runtime.context.name) if signed_in(runtime) else []}


def preferences(store: BaseStore, name: str) -> list[str]:
    return sorted(memory.value["text"] for memory in store.search(folder(name), limit=100))


def forget(store: BaseStore, name: str) -> int:
    """Delete everything kept about a customer, and say how many memories there were."""
    memories = store.search(folder(name), limit=1000)
    for memory in memories:
        store.delete(folder(name), memory.key)
    return len(memories)
