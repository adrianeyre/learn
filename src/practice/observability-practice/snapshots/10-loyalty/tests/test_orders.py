def test_an_order_is_made_and_kept(cafe):
    status, order = cafe.order(customer="C-1001", item="latte", milk="dairy")
    assert status == 201
    assert order == {
        "id": 1,
        "customer": "C-1001",
        "item": "latte",
        "milk": "dairy",
        "total": "£3.20",
        "points": 140,
        "status": "ready",
    }
    assert cafe.get("/orders/1") == (200, order)


def test_oat_milk_is_fetched_from_the_back_room():
    from cafe.kitchen import Kitchen

    assert Kitchen().steps_for("latte", "oat") == ["grind beans", "pull shot", "fetch oat milk", "steam milk"]
    assert Kitchen().steps_for("tea", "oat") == ["boil water", "brew tea"]


def test_an_item_that_isnt_on_the_menu_is_turned_away(cafe):
    status, reply = cafe.order(customer="C-1001", item="pizza")
    assert status == 400
    assert reply == {"error": "'pizza' isn't on the menu"}


def test_an_unknown_milk_is_turned_away(cafe):
    status, reply = cafe.order(customer="C-1001", item="latte", milk="goat")
    assert status == 400


def test_an_order_the_kitchen_cant_make_fails(cafe):
    # The known failing path: the menu calls it "blueberry muffin", but the kitchen's cabinet still says "muffin".
    status, reply = cafe.order(customer="C-1004", item="blueberry muffin")
    assert status == 502
    assert reply == {"id": 1, "error": "The kitchen couldn't make your order"}


def test_the_health_checks_say_ok_even_while_orders_fail(cafe):
    cafe.order(customer="C-1004", item="blueberry muffin")
    assert cafe.get("/health") == (200, {"status": "ok"})
    assert cafe.get("/health", cafe.kitchen_url) == (200, {"status": "ok"})


def test_unknown_pages_are_not_found(cafe):
    assert cafe.get("/orders/99")[0] == 404
    assert cafe.get("/orders/abc")[0] == 404
