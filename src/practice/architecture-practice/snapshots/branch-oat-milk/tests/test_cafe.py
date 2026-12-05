"""What the café does, checked from the outside, over HTTP. These tests don't care how the code is arranged."""


def test_the_cafe_is_healthy(cafe):
    assert cafe.get("/health") == (200, {"status": "ok"})


def test_the_menu_lists_drinks_and_food_with_prices(cafe):
    status, body = cafe.get("/menu")
    assert status == 200
    assert body["items"][0] == {"id": "latte", "name": "Latte", "price": "£3.20", "kind": "drink"}
    assert [item["id"] for item in body["items"]] == ["latte", "flat_white", "espresso", "croissant"]


def test_an_order_adds_up_and_earns_a_stamp_per_drink(cafe):
    status, order = cafe.post("/orders", {"customer": "C42", "items": ["latte", "croissant"]})
    assert status == 201
    assert order == {"id": 1, "customer": "C42", "items": ["latte", "croissant"], "milk": "dairy", "total": "£5.80",
                     "stamps": 1}
    assert cafe.get("/orders/1") == (200, {"id": 1, "customer": "C42", "items": ["latte", "croissant"], "total": "£5.80"})


def test_eight_stamps_earn_a_free_drink(cafe):
    cafe.post("/orders", {"customer": "C7", "items": ["latte", "espresso"]})
    assert cafe.get("/loyalty/C7") == (200, {"customer": "C7", "stamps": 0, "free_drinks": 1})


def test_an_order_uses_up_stock_and_flags_what_to_reorder(cafe):
    cafe.post("/orders", {"customer": "C42", "items": ["latte", "croissant", "croissant"]})
    assert cafe.get("/stock") == (200, {"milk_ml": 4750, "coffee_g": 982, "croissants": 3, "oat_ml": 2000,
                                     "reorder": ["croissants"]})


def test_a_new_drink_can_be_added_to_the_menu(cafe):
    status, item = cafe.put("/menu/tea", {"name": "Tea", "price": "1.80", "kind": "drink"})
    assert (status, item) == (200, {"id": "tea", "name": "Tea", "price": "£1.80", "kind": "drink"})
    _, order = cafe.post("/orders", {"customer": "C42", "items": ["tea"]})
    assert (order["total"], order["stamps"]) == ("£1.80", 1)


def test_unknown_items_and_empty_orders_are_refused(cafe):
    assert cafe.post("/orders", {"customer": "C42", "items": ["tea"]}) == (400, {"error": "unknown item: tea"})
    assert cafe.post("/orders", {"customer": "C42", "items": []})[0] == 400
    assert cafe.get("/orders/99") == (404, {"error": "no such order"})
