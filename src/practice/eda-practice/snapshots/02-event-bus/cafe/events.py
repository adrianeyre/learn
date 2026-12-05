"""Events: things that have happened in the café, named in the past tense."""

from dataclasses import dataclass


@dataclass(frozen=True)
class OrderPlaced:
    order_id: int
