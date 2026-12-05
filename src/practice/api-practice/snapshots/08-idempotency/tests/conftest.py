import pytest
from cafe import app as cafe_app
from cafe import idempotency
from cafe.data import starting_orders


@pytest.fixture(autouse=True)
def fresh_orders():
    """Every test starts with the same morning's orders."""
    cafe_app.orders.clear()
    cafe_app.orders.update(starting_orders())
    idempotency.seen.clear()
