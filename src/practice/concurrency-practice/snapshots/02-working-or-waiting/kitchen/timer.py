"""A stopwatch for timing the kitchen."""

import time
from collections.abc import Iterator
from contextlib import contextmanager


def tenths(seconds: float) -> str:
    """Seconds rounded down to a tenth, so the few thousandths a busy computer adds don't change what's printed."""
    return f"{int(seconds * 10) / 10:.1f}s"


@contextmanager
def stopwatch(label: str) -> Iterator[None]:
    """Time the code inside the with block.

    perf_counter is the clock on the wall. process_time only counts the time the CPU spent working for this
    program, so the difference between them is time spent waiting.
    """
    start = time.perf_counter()
    start_working = time.process_time()
    yield
    elapsed = time.perf_counter() - start
    working = time.process_time() - start_working
    print(f"{label}: {tenths(elapsed)} on the clock, {tenths(working)} of it working")
