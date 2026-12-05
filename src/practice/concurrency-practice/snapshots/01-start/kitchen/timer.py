"""A stopwatch for timing the kitchen."""

import time
from collections.abc import Iterator
from contextlib import contextmanager


def tenths(seconds: float) -> str:
    """Seconds rounded down to a tenth, so the few thousandths a busy computer adds don't change what's printed."""
    return f"{int(seconds * 10) / 10:.1f}s"


@contextmanager
def stopwatch(label: str) -> Iterator[None]:
    """Time the code inside the with block, and print how long it took."""
    start = time.perf_counter()
    yield
    print(f"{label} in {tenths(time.perf_counter() - start)}")
