from cafe.app import app
from fastapi.testclient import TestClient

client = TestClient(app)
LATTE = {"customer_id": "C42", "lines": [{"item_id": "latte"}]}


def count_orders():
    return len(client.get("/v1/orders", params={"limit": 50}).json()["items"])


def test_a_retried_order_with_the_same_key_is_made_once():
    before = count_orders()
    first = client.post("/v1/orders", json=LATTE, headers={"Idempotency-Key": "till-1-0042"})
    retry = client.post("/v1/orders", json=LATTE, headers={"Idempotency-Key": "till-1-0042"})
    assert first.status_code == retry.status_code == 201
    assert retry.json()["id"] == first.json()["id"]
    assert retry.headers["Idempotent-Replayed"] == "true"
    assert count_orders() == before + 1


def test_different_keys_make_different_orders():
    first = client.post("/v1/orders", json=LATTE, headers={"Idempotency-Key": "till-1-0043"})
    second = client.post("/v1/orders", json=LATTE, headers={"Idempotency-Key": "till-1-0044"})
    assert first.json()["id"] != second.json()["id"]


def test_reusing_a_key_for_a_different_order_is_a_problem():
    client.post("/v1/orders", json=LATTE, headers={"Idempotency-Key": "till-1-0045"})
    tea = {"customer_id": "C42", "lines": [{"item_id": "tea"}]}
    response = client.post("/v1/orders", json=tea, headers={"Idempotency-Key": "till-1-0045"})
    assert response.status_code == 422
    assert response.json()["type"] == "https://cafe.example/problems/idempotency-key-reused"
