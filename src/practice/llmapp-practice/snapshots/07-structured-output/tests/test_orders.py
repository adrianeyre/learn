from cafe.orders import ORDER_SCHEMA, describe, take_order


def test_reads_an_order_as_json():
    assert take_order("Two oat flat whites and a muffin, please") == {
        "items": [{"name": "flat white", "quantity": 2, "milk": "oat"}, {"name": "muffin", "quantity": 1, "milk": None}]
    }


def test_the_schema_needs_every_field():
    line = ORDER_SCHEMA["properties"]["items"]["items"]
    assert line["required"] == ["name", "quantity", "milk"]
    assert line["additionalProperties"] is False


def test_describe_prices_the_order_from_the_menu():
    order = {"items": [{"name": "flat white", "quantity": 2, "milk": "oat"}, {"name": "muffin", "quantity": 1, "milk": None}]}
    assert describe(order).splitlines() == [
        "2 x Flat white (oat milk)          £6.60",
        "1 x Blueberry muffin               £2.60",
        "Total                              £9.20",
    ]
