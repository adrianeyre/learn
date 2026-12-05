"""The shape of an 'order placed' event, shared by the producer and the consumer.

Events are JSON. The key is the customer's name, so every order from one
customer lands on the same partition and stays in order (Kafka › Topics,
Partitions & Offsets).
"""

from __future__ import annotations

import json
import random
from dataclasses import asdict, dataclass
from datetime import UTC, datetime
from uuid import uuid4

TOPIC = "orders-placed"
MENU = ("coffee", "tea", "hot chocolate", "cake", "toast")
CUSTOMERS = ("Ali", "Bea", "Cam", "Dee", "Eli")


@dataclass(frozen=True)
class OrderPlaced:
    order_id: str
    customer: str
    item: str
    quantity: int
    placed_at: str

    @property
    def key(self) -> bytes:
        return self.customer.encode()

    def to_bytes(self) -> bytes:
        return json.dumps(asdict(self), separators=(",", ":")).encode()

    @classmethod
    def from_bytes(cls, data: bytes) -> OrderPlaced:
        return cls(**json.loads(data))


def random_order(rng: random.Random | None = None, customer: str | None = None) -> OrderPlaced:
    """A random order, from `customer` if given, otherwise from a random regular."""
    rng = rng or random.Random()
    return OrderPlaced(
        order_id=str(uuid4()),
        customer=customer or rng.choice(CUSTOMERS),
        item=rng.choice(MENU),
        quantity=rng.randint(1, 3),
        placed_at=datetime.now(UTC).isoformat(timespec="seconds"),
    )
