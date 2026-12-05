"""The stock count, shared by every barista in the kitchen."""

import threading
import time

# How long a barista takes to pour, between reading the count and writing the new one.
POUR_SECONDS = 0.1


class Stock:
    def __init__(self, counts: dict[str, int], pour_seconds: float = POUR_SECONDS) -> None:
        self.counts = dict(counts)
        self.pour_seconds = pour_seconds
        self._lock = threading.Lock()  # one barista at a time may read and write the count

    def take(self, item: str, amount: int = 1) -> None:
        """Take some of an item: read the count, pour, then write the new count."""
        with self._lock:
            left = self.counts[item]  # 1. read the count off the board
            if self.pour_seconds:
                time.sleep(self.pour_seconds)  # 2. pour (slow, like any I/O)
            self.counts[item] = left - amount  # 3. write the new count back

    def left(self, item: str) -> int:
        with self._lock:
            return self.counts[item]
