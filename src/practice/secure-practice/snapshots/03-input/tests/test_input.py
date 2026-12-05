import pytest
from cafe.app import app
from fastapi.testclient import TestClient

client = TestClient(app)


def order(body):
    token = client.post("/login", json={"email": "sam@example.com", "password": "sunshine1"}).json()["token"]
    return client.post("/orders", json=body, headers={"Authorization": f"Bearer {token}"})


@pytest.mark.parametrize("quantity", [-10, 0, 21, 1_000_000])
def test_a_quantity_outside_1_to_20_is_turned_away(quantity):
    response = order({"lines": [{"item_id": "latte", "quantity": quantity}]})
    assert response.status_code == 422
    assert response.json()["errors"][0]["pointer"] == "#/lines/0/quantity"


def test_an_order_with_no_lines_is_turned_away():
    assert order({"lines": []}).status_code == 422


def test_a_note_longer_than_200_characters_is_turned_away():
    assert order({"lines": [{"item_id": "tea"}], "note": "x" * 201}).status_code == 422


def test_an_item_id_with_unexpected_characters_is_turned_away():
    assert order({"lines": [{"item_id": "latte'; --"}]}).status_code == 422


def test_fields_the_cafe_doesnt_expect_are_turned_away():
    assert order({"lines": [{"item_id": "latte", "price": 0}]}).status_code == 422


def test_a_sensible_order_still_works():
    response = order({"lines": [{"item_id": "latte", "quantity": 20}], "note": "For the office"})
    assert response.status_code == 201
    assert response.json()["total"] == {"amount": "64.00", "currency": "GBP"}
