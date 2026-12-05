import pytest
from cafe.app import app
from fastapi.testclient import TestClient

client = TestClient(app)


def test_the_menu_lists_every_item():
    names = [item["name"] for item in client.get("/menu").json()["menu"]]
    assert "Latte" in names and "Croissant" in names


def test_one_menu_item_has_its_own_url():
    assert client.get("/menu/latte").json()["name"] == "Latte"


def test_an_order_can_be_placed_and_read_back():
    order_id = client.post("/orders", json={"customer": "C42", "items": ["latte", "croissant"]}).json()["orderId"]
    order = client.get(f"/orders/{order_id}").json()
    assert order["items"] == ["latte", "croissant"]
    assert order["orderTotal"] == pytest.approx(5.80)


def test_a_customer_can_see_their_orders():
    orders = client.get("/customers/C42/orders").json()
    assert orders and {o["customer"] for o in orders} == {"C42"}


def test_an_order_can_be_cancelled():
    order_id = client.post("/orders", json={"customer": "C7", "items": ["tea"]}).json()["orderId"]
    client.delete(f"/orders/{order_id}")
    assert client.get(f"/orders/{order_id}").json() == {"error": "not found"}
