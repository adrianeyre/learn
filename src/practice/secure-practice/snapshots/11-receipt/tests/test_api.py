from cafe.app import app
from fastapi.testclient import TestClient

client = TestClient(app)


def login(email="sam@example.com", password="sunshine1"):
    token = client.post("/login", json={"email": email, "password": password}).json()["token"]
    return {"Authorization": f"Bearer {token}"}


def place(lines=(("latte", 1),), note="", who=None):
    body = {"lines": [{"item_id": i, "quantity": q} for i, q in lines], "note": note}
    return client.post("/orders", json=body, headers=who or login())


def test_the_menu_lists_what_you_can_order_with_prices():
    items = client.get("/menu").json()["items"]
    assert {"id": "latte", "name": "Latte", "price": {"amount": "3.20", "currency": "GBP"}} in items
    assert "pumpkin-spice-latte" not in {item["id"] for item in items}


def test_searching_the_menu_finds_items_by_name():
    found = client.get("/menu/search", params={"q": "lat"}).json()["items"]
    assert [item["id"] for item in found] == ["latte", "flat-white", "hot-chocolate"]


def test_logging_in_gives_a_token():
    response = client.post("/login", json={"email": "sam@example.com", "password": "sunshine1"})
    assert response.status_code == 200
    assert response.json()["token"].startswith("C42.")


def test_a_wrong_password_is_401():
    assert client.post("/login", json={"email": "sam@example.com", "password": "latte"}).status_code == 401


def test_placing_an_order_needs_a_login():
    response = client.post("/orders", json={"lines": [{"item_id": "latte"}]})
    assert response.status_code == 401
    assert response.headers["WWW-Authenticate"] == "Bearer"


def test_an_order_adds_up_to_the_penny():
    response = place(lines=[("latte", 2), ("croissant", 1)])
    assert response.status_code == 201
    order = response.json()
    assert order["customer_id"] == "C42"
    assert order["total"] == {"amount": "9.00", "currency": "GBP"}
    assert response.headers["Location"] == f"/orders/{order['id']}"


def test_you_can_only_order_what_is_on_the_menu():
    assert place(lines=[("pumpkin-spice-latte", 1)]).status_code == 422


def test_a_customer_can_read_their_own_order():
    response = client.get("/orders/1", headers=login())
    assert response.status_code == 200
    assert response.json()["customer_id"] == "C42"


def test_a_missing_order_is_404():
    assert client.get("/orders/99", headers=login()).status_code == 404


def test_a_receipt_lists_the_order_and_its_total():
    receipt = client.get("/orders/1/receipt", headers=login())
    assert receipt.status_code == 200
    assert receipt.text.splitlines() == [
        "Learn Café: order 1 for Sam Okafor",
        "1 x Latte: £3.20",
        "1 x Croissant: £2.60",
        "Total: £5.80",
    ]


def test_the_kitchen_screen_shows_orders_to_make_and_their_notes():
    place(lines=[("tea", 1)], note="Extra hot")
    page = client.get("/kitchen", headers=login("martin@example.com", "flat-white-forever"))
    assert page.status_code == 200
    assert "<h2>Order 5</h2><p>1 x Tea</p><p>Note: Extra hot</p>" in page.text


def test_the_kitchen_screen_is_for_staff_only():
    assert client.get("/kitchen", headers=login()).status_code == 403


def test_a_wrong_method_is_405_and_says_which_methods_are_allowed():
    response = client.delete("/menu")
    assert response.status_code == 405
    assert response.headers["Allow"] == "GET"
    assert response.headers["Content-Type"] == "application/problem+json"


def test_requests_from_another_computer_are_refused():
    outsider = TestClient(app, client=("192.168.1.20", 50000))
    assert outsider.get("/menu").status_code == 403
