import load


def test_the_load_is_the_same_every_time():
    assert load.orders(20) == load.orders(20)


def test_the_load_has_a_slow_path_and_a_failing_path():
    sent = [order for _, order in load.orders(20)]
    assert sum(order.get("milk") == "oat" for order in sent) == 5
    assert sum(order["item"] == "blueberry muffin" for order in sent) == 2
    assert sum(order["item"] == "cheese toastie" for order in sent) == 3
