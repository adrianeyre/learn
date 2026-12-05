from cafe.discounts import StudentDiscount


def test_students_get_10_percent_off():
    assert StudentDiscount().amount_off([], 540) == 54
