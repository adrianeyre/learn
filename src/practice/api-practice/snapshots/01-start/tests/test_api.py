import pytest
from cafe.app import app
from fastapi.testclient import TestClient

client = TestClient(app)


def test_the_menu_lists_every_item():
    names = [item["name"] for item in client.get("/getMenu").json()["menu"]]
    assert "Latte" in names and "Croissant" in names


def test_an_order_can_be_placed_and_read_back():
    order_id = client.post("/createOrder", json={"customer": "C42", "items": ["latte", "croissant"]}).json()["orderId"]
    order = client.get("/getOrder", params={"id": order_id}).json()
    assert order["items"] == ["latte", "croissant"]
    assert order["orderTotal"] == pytest.approx(5.80)


def test_a_customer_can_see_their_orders():
    orders = client.get("/customer/C42/getOrders").json()["orders"]
    assert {o["customer"] for o in orders} == {"C42"}
