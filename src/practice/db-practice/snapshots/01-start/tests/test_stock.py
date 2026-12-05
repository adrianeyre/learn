import pytest

from cafe.stock import OutOfStock, on_hand, sell
from cafe.two_tills import atomic, immediate, read_then_write, run


def test_selling_takes_one_off_the_count(db):
    sell(db, "Brownie")
    assert on_hand(db, "Brownie") == 9


def test_the_count_can_not_go_below_zero(db):
    with pytest.raises(OutOfStock):
        sell(db, "Brownie", 11)
    assert on_hand(db, "Brownie") == 10


def test_two_tills_reading_then_writing_lose_a_sale(tmp_path):
    assert run(tmp_path, read_then_write) == 9


@pytest.mark.parametrize("how", [atomic, immediate])
def test_an_atomic_update_or_begin_immediate_keeps_both_sales(tmp_path, how):
    assert run(tmp_path, how) == 8
