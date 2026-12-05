from cafe.app import app
from fastapi.testclient import TestClient

client = TestClient(app)


def place(customer_id="C42", lines=(("latte", 1), ("croissant", 1))):
    body = {"customer_id": customer_id, "lines": [{"item_id": i, "quantity": q} for i, q in lines]}
    return client.post("/v1/orders", json=body)


def test_the_menu_lists_every_item_with_its_price():
    response = client.get("/v1/menu")
    assert response.status_code == 200
    assert {"id": "latte", "name": "Latte", "price": {"amount": "3.20", "currency": "GBP"}} in response.json()["items"]


def test_a_missing_menu_item_is_404():
    assert client.get("/v1/menu/lattee").status_code == 404


def test_placing_an_order_is_201_with_a_location():
    response = place()
    assert response.status_code == 201
    assert response.headers["Location"] == f"/v1/orders/{response.json()['id']}"


def test_an_order_adds_up_to_the_penny():
    order = place(lines=[("latte", 2), ("croissant", 1)]).json()
    assert order["total"] == {"amount": "9.00", "currency": "GBP"}
    assert order["lines"][0]["line_total"] == {"amount": "6.40", "currency": "GBP"}


def test_dates_are_iso_8601_in_utc():
    assert client.get("/v1/orders/1").json()["placed_at"] == "2026-03-02T08:15:00Z"


def test_a_request_that_doesnt_fit_the_shape_is_422():
    assert place(lines=[("latte", 0)]).status_code == 422
    assert client.post("/v1/orders", json={"customer": "C42", "lines": [{"item_id": "tea"}]}).status_code == 422


def test_responses_never_show_internal_fields():
    assert "cost_pence" not in client.get("/v1/menu/latte").text
    assert "till" not in client.get("/v1/orders/1").json()


def test_a_missing_order_is_404():
    assert client.get("/v1/orders/999").status_code == 404


def test_an_order_moves_on_one_status_at_a_time():
    order_id = place().json()["id"]
    assert client.patch(f"/v1/orders/{order_id}", json={"status": "brewing"}).status_code == 200
    assert client.patch(f"/v1/orders/{order_id}", json={"status": "collected"}).status_code == 409


def test_cancelling_is_204_and_the_order_is_gone():
    order_id = place(customer_id="C7", lines=[("tea", 1)]).json()["id"]
    response = client.delete(f"/v1/orders/{order_id}")
    assert response.status_code == 204 and response.content == b""
    assert client.get(f"/v1/orders/{order_id}").status_code == 404


def test_a_collected_order_cannot_be_cancelled():
    assert client.delete("/v1/orders/1").status_code == 409


def test_put_replaces_a_customer_and_is_idempotent():
    details = {"name": "Mo Patel", "email": "mo@example.com"}
    assert client.put("/v1/customers/C99", json=details).status_code == 201
    assert client.put("/v1/customers/C99", json=details).status_code == 200
    assert client.get("/v1/customers/C99").json() == {"id": "C99", **details}


def test_a_customer_can_see_their_orders():
    orders = client.get("/v1/customers/C42/orders", params={"limit": 50}).json()["items"]
    assert orders and {o["customer_id"] for o in orders} == {"C42"}
