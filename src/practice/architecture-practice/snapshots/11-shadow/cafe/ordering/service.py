"""Ordering's rules: an order needs a customer and known items, and its total is the sum of their prices."""

import time

from cafe.database import Transaction
from cafe.loyalty import LoyaltyUnavailable
from cafe.money import pence
from cafe.ordering.store import MenuStore, OrderStore


class InvalidOrder(Exception):
    pass


class Ordering:
    def __init__(self, db, loyalty, supplies, events, cache_menu=0):
        """loyalty and supplies are the other modules, used only through their public interfaces. events tells
        anyone who's interested when the menu changes, without Ordering knowing who they are."""
        self.db, self.loyalty, self.supplies, self.events = db, loyalty, supplies, events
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
        self.events.publish("menu-item-changed", {"id": item_id, "kind": kind})
        return self.menu.get(item_id)

    def place_order(self, customer, item_ids):
        """One transaction covers the order and the stock. Loyalty runs in another process now, so it can't be part of
        that transaction: it's called once the order is saved."""
        if not customer or not item_ids:
            raise InvalidOrder("an order needs a customer and at least one item")
        with Transaction(self.db):
            items = [self.menu.get(item_id) for item_id in item_ids]
            for item_id, item in zip(item_ids, items):
                if item is None:
                    raise InvalidOrder(f"unknown item: {item_id}")
            total = sum(item["price_pence"] for item in items)
            order_id = self.orders.add(customer, item_ids, total)
            self.supplies.use(item_ids)
        # The order matters more than its stamps. If Loyalty can't be reached, keep the stamps to send later
        # (python -m cafe send-pending), rather than turning the customer away.
        try:
            stamps = self.loyalty.add_stamps(customer, order_id, item_ids)["stamps"]
        except LoyaltyUnavailable:
            with Transaction(self.db):
                self.orders.add_pending_stamps(order_id, customer, item_ids)
            stamps = "pending"
        self.events.publish("order-placed", {"order_id": order_id, "items": item_ids})
        return {"id": order_id, "customer": customer, "items": item_ids, "total_pence": total, "stamps": stamps}

    def send_pending_stamps(self):
        """Try again to send any stamps Loyalty missed. Returns what happened to each order."""
        sent = []
        for pending in self.orders.pending_stamps():
            card = self.loyalty.add_stamps(pending["customer"], pending["order_id"], pending["items"])
            with Transaction(self.db):
                self.orders.remove_pending_stamps(pending["order_id"])
            sent.append((pending["order_id"], card))
        return sent

    def get_order(self, order_id):
        return self.orders.get(order_id)
