"""The kitchen's database: where the café's menu really lives. It is slow on purpose.

Every read and write waits KITCHEN_DELAY seconds (1 by default), like a busy database on a computer far away.
It keeps the menu in memory, starting from menu.json, so a price you change lasts until the service restarts.
"""

import json
import logging
import os
import threading
import time
from pathlib import Path

DELAY = float(os.environ.get("KITCHEN_DELAY", "1"))
log = logging.getLogger("kitchen")

with open(Path(__file__).with_name("menu.json"), encoding="utf-8") as file:
    _items = {item["id"]: item for item in json.load(file)}
_lock = threading.Lock()
queries = 0  # how many times the kitchen has been asked since the service started


def _ask(what):
    """Counts the question, then waits, as a slow database would."""
    global queries
    with _lock:
        queries += 1
    log.info("kitchen: %s", what)
    time.sleep(DELAY)


def read_menu():
    """Every item on the menu."""
    _ask("reading the whole menu")
    return [dict(item) for item in _items.values()]


def read_item(item_id):
    """One item, or None if there's no such item."""
    _ask(f"reading item {item_id}")
    item = _items.get(item_id)
    return dict(item) if item else None


def update_price(item_id, price):
    """Changes an item's price. Returns the changed item, or None if there's no such item."""
    _ask(f"changing the price of item {item_id} to {price}")
    with _lock:
        if item_id not in _items:
            return None
        _items[item_id]["price"] = price
        return dict(_items[item_id])
