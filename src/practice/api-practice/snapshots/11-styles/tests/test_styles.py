"""The same "place an order", three ways the café runs it: a REST resource, an RPC call and an event."""

import json

from cafe import events
from cafe.app import app
from fastapi.testclient import TestClient

client = TestClient(app)
LATTE = {"customer_id": "C42", "lines": [{"item_id": "latte"}]}


def test_rest_posts_a_new_order_resource():
    response = client.post("/v2/orders", json=LATTE)
    assert response.status_code == 201 and response.json()["total"]["amount"] == "3.20"


def test_rpc_calls_a_procedure_by_name():
    response = client.post("/rpc", json={"jsonrpc": "2.0", "method": "placeOrder", "params": LATTE, "id": 7})
    assert response.status_code == 200
    assert response.json()["id"] == 7 and response.json()["result"]["total"]["amount"] == "3.20"


def test_rpc_errors_come_back_in_the_body_with_200():
    response = client.post("/rpc", json={"jsonrpc": "2.0", "method": "orderLatte", "id": 8})
    assert response.status_code == 200
    assert response.json()["error"] == {"code": -32601, "message": "There's no method called 'orderLatte'"}


def test_placing_an_order_announces_an_event():
    order_id = client.post("/v2/orders", json=LATTE).json()["id"]
    [event] = [json.loads(line) for line in events.LOG.read_text().splitlines()]
    assert event["type"] == "cafe.order.placed" and event["id"] == f"order-{order_id}-placed"
    assert event["data"] == {
        "order_id": order_id,
        **{"customer_id": "C42", "lines": [{"item_id": "latte", "quantity": 1}]},
    }


def test_a_retried_order_doesnt_announce_a_second_event():
    for _ in range(2):
        client.post("/v2/orders", json=LATTE, headers={"Idempotency-Key": "till-2-0001"})
    assert len(events.LOG.read_text().splitlines()) == 1
