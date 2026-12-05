from dataclasses import FrozenInstanceError

import pytest

from cafe.menu import parse_prices
from cafe.sales import Sale, parse_sale, tidy


def test_parse_sale_makes_a_tidy_sale_from_a_row():
    row = {"receipt": "R002", "time": "07:45", "item": "Flat White", "quantity": "2", "discount": "STAFF"}
    assert parse_sale(row) == Sale("R002", "07:45", "flat white", 2, "STAFF")


def test_parse_prices_reads_pence():
    assert parse_prices([{"item": "latte", "price": "320"}]) == {"latte": 320}


def test_a_sale_cannot_be_changed():
    sale = Sale("R001", "07:32", "latte", 1, "")
    with pytest.raises(FrozenInstanceError):
        sale.quantity = 2


def test_tidy_makes_a_new_sale_and_leaves_the_old_one_alone():
    messy = Sale("R002", "07:45", " Flat White", 2, "STAFF")
    assert tidy(messy) == Sale("R002", "07:45", "flat white", 2, "STAFF")
    assert messy.item == " Flat White"
