"""Calls the model: the one place the app talks to it.

By default that's the Practice Model, which is free, offline and gives the same answer every run. Set
LEARN_MODEL_URL to point the same code at a real model instead (see README.md).
"""

from __future__ import annotations

import os
import random
import sys
from functools import cache
from typing import Any

from practice_model import connect

from .retry import with_retries

# Give up on one attempt after this long. A stuck request should fail fast, so a retry or a fallback can take over.
TIMEOUT_SECONDS = 10.0
# The Practice Model's waits use a seed, so the Terminal Labs show the same numbers. With a real model the jitter is
# truly random, which is the point of it.
_jitter = random.Random(None if os.environ.get("LEARN_MODEL_URL") else 5)


@cache
def model() -> Any:
    """The model to talk to: the Practice Model, or a real one if LEARN_MODEL_URL is set."""
    return connect()


def complete(messages: list[dict[str, Any]], *, timeout: float = TIMEOUT_SECONDS, **settings: Any) -> Any:
    """Send messages to the model and return its response, retrying the errors that are worth retrying."""
    return with_retries(lambda: model().chat(messages, timeout=timeout, **settings), rng=_jitter, log=_log)


def reply_text(response: dict[str, Any]) -> str:
    """The text of the model's reply."""
    return response["choices"][0]["message"]["content"] or ""


def _log(text: str) -> None:
    print(text, file=sys.stderr)
