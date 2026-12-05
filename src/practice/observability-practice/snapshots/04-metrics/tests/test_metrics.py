def test_orders_are_counted_by_item_and_outcome(cafe):
    cafe.order(customer="C-1001", item="latte", milk="oat")
    cafe.order(customer="C-1002", item="latte")
    cafe.order(customer="C-1004", item="blueberry muffin")
    cafe.order(customer="C-1004", item="pizza")
    assert cafe.metric("cafe.orders") == {
        (("item", "latte"), ("outcome", "placed")): 2,
        (("item", "blueberry muffin"), ("outcome", "failed")): 1,
        (("item", "not on the menu"), ("outcome", "turned away")): 1,
    }


def test_every_order_is_timed_in_a_histogram(cafe):
    cafe.order(customer="C-1001", item="latte", milk="oat")
    cafe.order(customer="C-1002", item="latte")
    [latte] = cafe.metric("cafe.order.duration").values()
    assert latte.count == 2
    assert latte.max > 300  # oat milk is fetched from the back room
    assert latte.min < 300


def test_nothing_is_in_progress_once_the_orders_are_answered(cafe):
    cafe.order(customer="C-1001", item="tea")
    assert cafe.metric("cafe.orders.in_progress") == {(): 0}


def test_no_metric_has_a_customer_attribute(cafe):
    # A customer id would make a new time series for every customer: far too many.
    cafe.order(customer="C-1001", item="tea")
    cafe.order(customer="C-1002", item="tea")
    for name in ("cafe.orders", "cafe.order.duration"):
        for attributes in cafe.metric(name):
            assert "customer" not in dict(attributes)
    assert len(cafe.metric("cafe.orders")) == 1
