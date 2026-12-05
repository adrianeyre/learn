import cafe.app
import pytest
from cafe.data import starting_orders


@pytest.fixture(autouse=True)
def fresh_orders():
    """Every test starts with the same morning's orders."""
    cafe.app.orders.clear()
    cafe.app.orders.update(starting_orders())
