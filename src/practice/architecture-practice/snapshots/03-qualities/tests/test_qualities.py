"""The menu cache trades correctness for performance: fewer database reads, but a stale price for a while."""

from cafe.app import CafeHandler, start
from conftest import Client


def test_without_a_cache_every_request_reads_the_database_and_sees_new_prices(tmp_path):
    running = start(tmp_path)
    cafe = Client(running.url)
    for _ in range(5):
        cafe.get("/menu")
    cafe.put("/menu/latte", {"name": "Latte", "price": "3.40", "kind": "drink"})
    assert cafe.get("/menu")[1]["items"][0]["price"] == "£3.40"
    assert CafeHandler.menu_reads == 6
    running.stop()


def test_with_a_cache_the_database_is_read_once_but_a_new_price_is_not_seen(tmp_path):
    running = start(tmp_path, cache_menu=60)
    cafe = Client(running.url)
    for _ in range(5):
        cafe.get("/menu")
    cafe.put("/menu/latte", {"name": "Latte", "price": "3.40", "kind": "drink"})
    assert cafe.get("/menu")[1]["items"][0]["price"] == "£3.20"
    assert CafeHandler.menu_reads == 1
    running.stop()
