"""Loyalty owns its data: its tables live in its own database, and it keeps its own copy of which items are drinks."""

from cafe.database import tables
from conftest import Client


def test_each_service_has_its_own_tables(running):
    assert tables(running.data_dir) == {
        "cafe.db": ["menu", "orders", "pending_stamps", "recipes", "stock"],
        "loyalty.db": ["drinks", "loyalty_cards", "stamped_orders"],
        "stock.db": ["counted_orders", "recipes", "stock"],
    }


def test_loyalty_cards_moved_across_with_their_stamps(cafe):
    assert cafe.get("/loyalty/C7") == (200, {"customer": "C7", "stamps": 6, "free_drinks": 0})


def test_a_menu_change_keeps_loyaltys_copy_in_step(running):
    cafe = Client(running.url)
    cafe.put("/menu/tea", {"name": "Tea", "price": "1.80", "kind": "drink"})
    assert cafe.post("/orders", {"customer": "C42", "items": ["tea"]})[1]["stamps"] == 1
    cafe.put("/menu/tea", {"name": "Tea", "price": "1.80", "kind": "food"})
    assert cafe.post("/orders", {"customer": "C42", "items": ["tea"]})[1]["stamps"] == 1
