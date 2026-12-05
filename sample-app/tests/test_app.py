"""Unit tests for the Sample App (run with `pytest` in sample-app/)."""

import pytest

from app.main import MENU, create_app


@pytest.fixture
def client(tmp_path):
    app = create_app({"DATA_DIR": str(tmp_path), "TESTING": True})
    return app.test_client()


def test_index_greets_and_names_the_machine(client):
    body = client.get("/").get_json()
    assert body["message"] == "Welcome to the Learn Café!"
    assert body["served_by"]
    assert body["menu"] == list(MENU)


def test_greeting_comes_from_config(tmp_path):
    app = create_app({"DATA_DIR": str(tmp_path), "GREETING": "Hello from a ConfigMap"})
    assert app.test_client().get("/").get_json()["message"] == "Hello from a ConfigMap"


def test_healthz(client):
    response = client.get("/healthz")
    assert response.status_code == 200
    assert response.get_json() == {"status": "ok"}


def test_orders_are_saved_to_the_data_dir(client, tmp_path):
    assert client.get("/orders").get_json() == {"orders": []}
    response = client.post("/orders", json={"item": "Coffee", "customer": "Sam"})
    assert response.status_code == 201
    assert response.get_json()["id"] == 1
    assert response.get_json()["item"] == "coffee"
    assert (tmp_path / "orders.json").exists()
    # A new app reading the same folder still sees the order (like a volume).
    again = create_app({"DATA_DIR": str(tmp_path)}).test_client()
    assert [o["customer"] for o in again.get("/orders").get_json()["orders"]] == ["Sam"]


@pytest.mark.parametrize(
    "body, error",
    [({"item": "pizza", "customer": "Sam"}, "item must be one of"), ({"item": "tea"}, "customer is required")],
)
def test_bad_orders_are_rejected(client, body, error):
    response = client.post("/orders", json=body)
    assert response.status_code == 400
    assert error in response.get_json()["error"]


def test_clearing_orders_needs_the_admin_token_when_set(tmp_path):
    client = create_app({"DATA_DIR": str(tmp_path), "ADMIN_TOKEN": "s3cret"}).test_client()
    client.post("/orders", json={"item": "tea", "customer": "Ali"})
    assert client.delete("/orders").status_code == 401
    assert client.delete("/orders", headers={"Authorization": "Bearer s3cret"}).status_code == 204
    assert client.get("/orders").get_json() == {"orders": []}
