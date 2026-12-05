from cafe.app import app
from fastapi.testclient import TestClient

client = TestClient(app)
PROBLEMS = "https://cafe.example/problems/"


def test_a_missing_order_is_a_problem_details_object():
    response = client.get("/v1/orders/999")
    assert response.status_code == 404
    assert response.headers["content-type"] == "application/problem+json"
    assert response.json() == {
        "type": PROBLEMS + "order-not-found",
        "title": "Order not found",
        "status": 404,
        "detail": "There's no order 999. Check the id, or list orders with GET /orders.",
        "instance": "/v1/orders/999",
    }


def test_an_invalid_order_points_at_the_field_at_fault():
    response = client.post("/v1/orders", json={"customer_id": "C42", "lines": [{"item_id": "latte", "quantity": 0}]})
    assert response.status_code == 422
    problem = response.json()
    assert problem["type"] == PROBLEMS + "invalid-request"
    assert problem["errors"] == [
        {"pointer": "#/lines/0/quantity", "detail": "Input should be greater than or equal to 1"}
    ]


def test_an_unknown_menu_item_says_where_to_look():
    response = client.post("/v1/orders", json={"customer_id": "C42", "lines": [{"item_id": "lattee"}]})
    assert response.status_code == 422
    assert (
        response.json()["detail"] == "There's no menu item called 'lattee'. GET /menu lists everything you can order."
    )
    assert response.json()["errors"][0]["pointer"] == "#/lines/0/item_id"


def test_a_status_change_that_isnt_allowed_says_why():
    response = client.patch("/v1/orders/1", json={"status": "brewing"})
    assert response.status_code == 409
    assert response.json()["detail"].startswith("Order 1 is collected, so it can't move to brewing.")


def test_a_url_that_doesnt_exist_is_a_problem_too():
    response = client.get("/getMenu")
    assert response.status_code == 404
    assert response.json()["type"] == "about:blank"



def test_the_wrong_method_is_405_and_says_which_methods_work():
    for url in ["/v1/menu", "/v2/menu"]:
        response = client.delete(url)
        assert response.status_code == 405, url
        assert response.headers["Allow"] == "GET"
    assert client.put("/v2/orders/1").status_code == 405
