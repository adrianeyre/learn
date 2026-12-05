from cafe.receipts import Receipt, find_receipt, find_receipt_fast, receipts_by_customer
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


def test_binary_search_finds_the_same_receipt_as_linear_search():
    printed = receipts(1000)
    for number in range(990, printed[-1].number + 10):
        assert find_receipt_fast(printed, number) == find_receipt(printed, number)


def test_binary_search_on_no_receipts():
    assert find_receipt_fast([], 1001) is None


def test_grouping_by_customer_keeps_each_customers_receipts_in_printed_order():
    printed = [
        Receipt(1001, "Sam", 320),
        Receipt(1002, "Priya", 220),
        Receipt(1003, "Sam", 580),
        Receipt(1004, "Alex", 300),
        Receipt(1005, "Priya", 450),
    ]
    assert [r.number for r in receipts_by_customer(printed)] == [1004, 1002, 1005, 1001, 1003]
