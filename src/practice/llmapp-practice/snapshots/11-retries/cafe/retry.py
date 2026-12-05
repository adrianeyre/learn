"""Retries with exponential backoff and jitter, for the errors that are worth another try."""

from __future__ import annotations

import random
import time
from collections.abc import Callable
from typing import TypeVar

from practice_model import ModelError

T = TypeVar("T")

ATTEMPTS = 3  # the first try, then up to two retries
BASE_SECONDS = 0.5  # the first wait is up to this long...
MAX_SECONDS = 8.0  # ...each wait up to twice as long as the one before, but never longer than this


def backoff(attempt: int, rng: random.Random) -> float:
    """How long to wait after failed attempt number `attempt`: a random time up to an exponentially growing cap."""
    return rng.uniform(0, min(MAX_SECONDS, BASE_SECONDS * 2 ** (attempt - 1)))


def with_retries(
    call: Callable[[], T],
    *,
    attempts: int = ATTEMPTS,
    rng: random.Random | None = None,
    sleep: Callable[[float], None] | None = None,
    log: Callable[[str], None] = lambda text: None,
) -> T:
    """Run `call`, retrying errors marked retryable. Others, and the last failure, are raised for the caller."""
    rng = rng or random.Random()
    for attempt in range(1, attempts + 1):
        try:
            return call()
        except ModelError as error:
            reason = f"{error.status} {error}" if error.status else str(error)
            if not error.retryable:
                log(f"attempt {attempt} failed: {reason} (not worth retrying)")
                raise
            if attempt == attempts:
                log(f"attempt {attempt} failed: {reason}; giving up")
                raise
            wait = error.retry_after if error.retry_after is not None else backoff(attempt, rng)
            log(f"attempt {attempt} failed: {reason}; waiting {wait:.1f}s")
            (sleep or time.sleep)(wait)
    raise AssertionError("unreachable")
