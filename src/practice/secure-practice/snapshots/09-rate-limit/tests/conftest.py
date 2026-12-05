import cafe.app
import pytest
from cafe import limits
from cafe.data import starting_orders


@pytest.fixture(autouse=True)
def fresh_orders():
    """Every test starts with the same morning's orders, and no failed logins."""
    cafe.app.orders.clear()
    cafe.app.orders.update(starting_orders())
    limits.failures.clear()


@pytest.fixture(autouse=True)
def secret_key(monkeypatch):
    """A key for the tests only. The real one comes from the environment, and is never in the code."""
    monkeypatch.setenv("CAFE_SECRET_KEY", "a-key-for-the-tests-only-never-use-it-anywhere-else")
