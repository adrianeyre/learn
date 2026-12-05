"""A rate limit on logging in, so a script can't guess passwords for ever: after 5 wrong passwords for one email in
a minute, that email can't log in again until the minute is up, even with the right password.

It's kept in memory, so it's for one server only, and restarting the server forgets it. A café with several servers
would keep it somewhere they all share."""

import math
import threading
import time

MAX_FAILURES = 5
WINDOW = 60  # seconds

failures: dict[str, list[float]] = {}  # email → when each recent wrong password was tried
_lock = threading.Lock()


def _recent(key: str, now: float) -> list[float]:
    recent = [t for t in failures.get(key, []) if now - t < WINDOW]
    failures[key] = recent
    return recent


def retry_after(key: str, now: float | None = None) -> int:
    """How many seconds until this key may try again: 0 if it may try now."""
    now = time.monotonic() if now is None else now
    with _lock:
        recent = _recent(key, now)
        if len(recent) < MAX_FAILURES:
            return 0
        return max(1, math.ceil(recent[0] + WINDOW - now))


def failed(key: str, now: float | None = None) -> None:
    now = time.monotonic() if now is None else now
    with _lock:
        _recent(key, now).append(now)


def succeeded(key: str) -> None:
    with _lock:
        failures.pop(key, None)
