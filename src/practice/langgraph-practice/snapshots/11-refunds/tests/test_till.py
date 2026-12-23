from cafe import shop


def test_the_till_records_a_refund():
    shop.current.refund("O-1001", 320)
    assert shop.current.till == ["refunded £3.20 on O-1001"]
