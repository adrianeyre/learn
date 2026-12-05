import pytest
from cafe.app import app
from fastapi.testclient import TestClient

client = TestClient(app)


def place(customer="C42", items=("latte", "croissant")):
    return client.post("/orders", json={"customer": customer, "items": list(items)})


def test_the_menu_lists_every_item():
    response = client.get("/menu")
    assert response.status_code == 200
    names = [item["name"] for item in response.json()["menu"]]
    assert "Latte" in names and "Croissant" in names


def test_a_missing_menu_item_is_404():
    assert client.get("/menu/lattee").status_code == 404


def test_placing_an_order_is_201_with_a_location():
    response = place()
    assert response.status_code == 201
    assert response.headers["Location"] == f"/orders/{response.json()['id']}"
    assert response.json()["orderTotal"] == pytest.approx(5.80)


def test_an_order_with_an_unknown_item_is_400():
    assert place(items=["lattee"]).status_code == 400


def test_a_missing_order_is_404():
    assert client.get("/orders/999").status_code == 404


def test_an_order_moves_on_one_status_at_a_time():
    order_id = place().json()["id"]
    assert client.patch(f"/orders/{order_id}", json={"status": "brewing"}).status_code == 200
    assert client.patch(f"/orders/{order_id}", json={"status": "collected"}).status_code == 409


def test_cancelling_is_204_and_the_order_is_gone():
    order_id = place(customer="C7", items=["tea"]).json()["id"]
    response = client.delete(f"/orders/{order_id}")
    assert response.status_code == 204 and response.content == b""
    assert client.get(f"/orders/{order_id}").status_code == 404


def test_a_collected_order_cannot_be_cancelled():
    assert client.delete("/orders/1").status_code == 409


def test_put_replaces_a_customer_and_is_idempotent():
    details = {"name": "Mo Patel", "email": "mo@example.com"}
    assert client.put("/customers/C99", json=details).status_code == 201
    assert client.put("/customers/C99", json=details).status_code == 200
    assert client.get("/customers/C99").json() == {"id": "C99", **details}


def test_a_customer_can_see_their_orders():
    orders = client.get("/customers/C42/orders").json()
    assert orders and {o["customer"] for o in orders} == {"C42"}
