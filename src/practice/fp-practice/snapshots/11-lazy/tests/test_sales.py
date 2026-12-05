from dataclasses import FrozenInstanceError

import pytest

from cafe.sales import Sale, load_sales, read_sales, tidy


def test_loading_the_sales_twice_gives_the_same_sales():
    first = load_sales("data/sales.csv")
    second = load_sales("data/sales.csv")
    assert len(first) == 19
    assert first == second


def test_read_sales_hands_out_one_sale_at_a_time():
    sales = read_sales("data/sales.csv")
    assert next(sales) == Sale("R001", "07:32", "latte", 1, "")
    assert next(sales) == Sale("R001", "07:32", "croissant", 1, "")


def test_read_sales_reads_one_file_after_another():
    sales = tuple(read_sales("data/sales.csv", "data/sales.csv"))
    assert len(sales) == 38
    assert sales[19] == sales[0]


def test_a_sale_cannot_be_changed():
    sale = Sale("R001", "07:32", "latte", 1, "")
    with pytest.raises(FrozenInstanceError):
        sale.quantity = 2


def test_tidy_makes_a_new_sale_and_leaves_the_old_one_alone():
    messy = Sale("R002", "07:45", " Flat White", 2, "STAFF")
    assert tidy(messy) == Sale("R002", "07:45", "flat white", 2, "STAFF")
    assert messy.item == " Flat White"
