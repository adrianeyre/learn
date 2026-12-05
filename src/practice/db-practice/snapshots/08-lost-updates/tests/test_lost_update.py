import sqlite3

from cafe import stock
from cafe.db import connect


def test_a_sale_at_the_other_till_is_never_lost(db_path, monkeypatch):
    """Till 2 sells a Brownie just after Till 1 has read the count, and before Till 1 writes.

    Whatever the fix (an atomic UPDATE, or BEGIN IMMEDIATE so Till 2 has to wait), every sale that happens must
    show in the count: none may vanish.
    """
    till_1, till_2 = connect(db_path), connect(db_path, timeout=0)
    real_on_hand = stock.on_hand
    till_2_sold = []

    def on_hand_then_till_2_sells(conn, item):
        left = real_on_hand(conn, item)
        if conn is till_1 and not till_2_sold:
            try:
                stock.sell(till_2, item)
                till_2_sold.append(1)
            except sqlite3.OperationalError:  # "database is locked": Till 2 would wait, then try again
                till_2_sold.append(0)
        return left

    monkeypatch.setattr(stock, "on_hand", on_hand_then_till_2_sells)
    stock.sell(till_1, "Brownie")
    monkeypatch.undo()
    assert stock.on_hand(till_1, "Brownie") == 10 - 1 - sum(till_2_sold)
    till_1.close()
    till_2.close()


def test_two_tills_each_selling_one_take_two_off(db_path):
    till_1, till_2 = connect(db_path), connect(db_path)
    stock.sell(till_1, "Brownie")
    stock.sell(till_2, "Brownie")
    assert stock.on_hand(till_1, "Brownie") == 8
    till_1.close()
    till_2.close()


def test_the_last_one_can_only_be_sold_once(db_path):
    till_1, till_2 = connect(db_path), connect(db_path)
    stock.sell(till_1, "Brownie", 9)
    stock.sell(till_2, "Brownie")
    try:
        stock.sell(till_1, "Brownie")
    except stock.OutOfStock:
        pass
    assert stock.on_hand(till_1, "Brownie") == 0
    till_1.close()
    till_2.close()
