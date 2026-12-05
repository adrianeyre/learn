from cafe.receipts import find_receipt
from cafe.samples import receipts


def test_find_a_receipt_by_number():
    printed = receipts(1000)
    last = printed[-1]
    assert find_receipt(printed, last.number) == last
    assert find_receipt(printed, printed[0].number) == printed[0]


def test_a_missing_receipt_is_none():
    printed = receipts(1000)
    assert find_receipt(printed, 1000) is None  # numbers start above 1000
    assert find_receipt(printed, printed[-1].number + 1) is None
