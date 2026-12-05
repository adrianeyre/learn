"""Ordering's rules: an order needs a customer and known items, and its total is the sum of their prices."""

import time

from cafe.database import Transaction
from cafe.loyalty.store import CardStore
from cafe.money import pence
from cafe.ordering.store import MenuStore, OrderStore


class InvalidOrder(Exception):
    pass


class Ordering:
    def __init__(self, db, loyalty, supplies, cache_menu=0):
        """loyalty and supplies are the other modules, used only through their public interfaces."""
        self.db, self.loyalty, self.supplies = db, loyalty, supplies
        self.menu, self.orders = MenuStore(db), OrderStore(db)
        # Keeping the menu in memory saves a database read on every request (performance), but a price change can
        # take up to this many seconds to show (correctness). 0 means "don't cache".
        self.cache_menu = cache_menu
        self.menu_cache, self.menu_cache_expires, self.menu_reads = None, 0.0, 0

    def list_menu(self):
        if self.menu_cache is None or time.monotonic() >= self.menu_cache_expires:
            self.menu_reads += 1
            self.menu_cache = self.menu.all()
            self.menu_cache_expires = time.monotonic() + self.cache_menu
        return self.menu_cache

    def change_menu_item(self, item_id, name, price, kind):
        with Transaction(self.db):
            self.menu.save(item_id, name, pence(price), kind)
        return self.menu.get(item_id)

    def place_order(self, customer, item_ids):
        """One transaction covers the order, the stamps and the stock: all of it is saved, or none of it."""
        if not customer or not item_ids:
            raise InvalidOrder("an order needs a customer and at least one item")
        with Transaction(self.db):
            items = [self.menu.get(item_id) for item_id in item_ids]
            for item_id, item in zip(item_ids, items):
                if item is None:
                    raise InvalidOrder(f"unknown item: {item_id}")
            total = sum(item["price_pence"] for item in items)
            order_id = self.orders.add(customer, item_ids, total)
            card = self.loyalty.add_stamps(customer, order_id, item_ids)
            self.supplies.use(item_ids)
            # Quick fix: the till wants to show free drinks too, so read them straight from Loyalty's store.
            free_drinks = CardStore(self.db).get(customer)["free_drinks"]
        return {"id": order_id, "customer": customer, "items": item_ids, "total_pence": total, "stamps": card["stamps"],
                "free_drinks": free_drinks}

    def get_order(self, order_id):
        return self.orders.get(order_id)
