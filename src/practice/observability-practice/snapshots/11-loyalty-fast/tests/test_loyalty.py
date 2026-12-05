from cafe import loyalty


def test_every_past_order_is_a_point():
    assert loyalty.points("C-1001")[0] == 140
    assert loyalty.points("C-1004")[0] == 6000
    assert loyalty.points("C-9999")[0] == 0


def test_the_receipt_shows_the_points(cafe):
    status, order = cafe.order(customer="C-1006", item="tea")
    assert order["points"] == 12


def test_a_regular_customer_waits_no_longer_than_anyone_else():
    assert loyalty.points("C-1004") == (6000, 1)
    assert loyalty.points("C-1006") == (12, 1)
