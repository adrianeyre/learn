"""Calls the model: the one place the app talks to it.

By default that's the Practice Model, which is free, offline and gives the same answer every run. Set
LEARN_MODEL_URL to point the same code at a real model instead (see README.md).
"""

from __future__ import annotations

from functools import cache
from typing import Any

from practice_model import connect


@cache
def model() -> Any:
    """The model to talk to: the Practice Model, or a real one if LEARN_MODEL_URL is set."""
    return connect()


def complete(messages: list[dict[str, Any]], **settings: Any) -> Any:
    """Send messages to the model and return its whole response."""
    return model().chat(messages, **settings)


def reply_text(response: dict[str, Any]) -> str:
    """The text of the model's reply."""
    return response["choices"][0]["message"]["content"] or ""
