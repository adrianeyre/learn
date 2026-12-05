from cafe.orders import describe


def test_describe_prices_the_order_from_the_menu():
    order = {"items": [{"name": "latte", "quantity": 2}, {"name": "scone", "quantity": 1}]}
    assert describe(order).splitlines() == [
        "2 x Latte                          £6.40",
        "1 x Scone                          £2.50",
        "Total                              £8.90",
    ]
