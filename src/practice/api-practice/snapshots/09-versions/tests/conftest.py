import pytest
from cafe import idempotency, v1
from cafe.data import starting_orders


@pytest.fixture(autouse=True)
def fresh_orders():
    """Every test starts with the same morning's orders."""
    v1.orders.clear()
    v1.orders.update(starting_orders())
    idempotency.seen.clear()
