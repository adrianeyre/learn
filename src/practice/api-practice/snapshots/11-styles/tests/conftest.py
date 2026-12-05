import pytest
from cafe import events, idempotency, v1
from cafe.data import starting_orders


@pytest.fixture(autouse=True)
def fresh_orders(tmp_path, monkeypatch):
    """Every test starts with the same morning's orders, and its own empty events.jsonl."""
    monkeypatch.setattr(events, "LOG", tmp_path / "events.jsonl")
    v1.orders.clear()
    v1.orders.update(starting_orders())
    idempotency.seen.clear()
