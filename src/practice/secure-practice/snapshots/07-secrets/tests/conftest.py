import cafe.app
import pytest
from cafe.data import starting_orders


@pytest.fixture(autouse=True)
def fresh_orders():
    """Every test starts with the same morning's orders."""
    cafe.app.orders.clear()
    cafe.app.orders.update(starting_orders())


@pytest.fixture(autouse=True)
def secret_key(monkeypatch):
    """A key for the tests only. The real one comes from the environment, and is never in the code."""
    monkeypatch.setenv("CAFE_SECRET_KEY", "a-key-for-the-tests-only-never-use-it-anywhere-else")
