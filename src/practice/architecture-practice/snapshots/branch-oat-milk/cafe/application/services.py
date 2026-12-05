"""The café's use cases. Each one loads what it needs, applies the domain's rules, and saves the result."""

import time

from cafe.data.database import Transaction
from cafe.data.repositories import INGREDIENTS, LoyaltyRepository, MenuRepository, OrderRepository, StockRepository
from cafe.domain.models import LoyaltyCard, MenuItem, Order, StockLevel, pence


class NotFound(Exception):
    pass


class InvalidOrder(Exception):
    pass


def to_menu_item(row):
    return MenuItem(row["id"], row["name"], row["price_pence"], row["kind"], {i: row[i] for i in INGREDIENTS})


class CafeService:
    def __init__(self, db, cache_menu=0):
        self.db = db
        self.menu = MenuRepository(db)
        self.orders = OrderRepository(db)
        self.loyalty = LoyaltyRepository(db)
        self.stock = StockRepository(db)
        # Keeping the menu in memory saves a database read on every request (performance), but a price change can
        # take up to this many seconds to show (correctness). 0 means "don't cache".
        self.cache_menu = cache_menu
        self.menu_cache, self.menu_cache_expires, self.menu_reads = None, 0.0, 0

    def list_menu(self):
        if self.menu_cache is None or time.monotonic() >= self.menu_cache_expires:
            self.menu_reads += 1
            self.menu_cache = [to_menu_item(row) for row in self.menu.all()]
            self.menu_cache_expires = time.monotonic() + self.cache_menu
        return self.menu_cache

    def change_menu_item(self, item_id, name, price, kind):
        with Transaction(self.db):
            self.menu.save(item_id, name, pence(price), kind)
        return to_menu_item(self.menu.get(item_id))

    def place_order(self, customer, item_ids, milk="dairy"):
        if not customer or not item_ids:
            raise InvalidOrder("an order needs a customer and at least one item")
        with Transaction(self.db):
            rows = [self.menu.get(item_id) for item_id in item_ids]
            for item_id, row in zip(item_ids, rows):
                if row is None:
                    raise InvalidOrder(f"unknown item: {item_id}")
            order = Order(customer, [to_menu_item(row) for row in rows], milk)
            order.id = self.orders.add(customer, item_ids, order.total_pence, milk)
            for item in order.items:
                for ingredient, amount in item.recipe.items():
                    if ingredient == "milk_ml" and milk == "oat":
                        ingredient = "oat_ml"
                    self.stock.take(ingredient, amount)
            card = self.loyalty_card(customer)
            card.add_stamps(order.drinks)
            self.loyalty.save(card.customer, card.stamps, card.free_drinks)
        return order, card

    def get_order(self, order_id):
        row = self.orders.get(order_id)
        if row is None:
            raise NotFound("no such order")
        return row

    def loyalty_card(self, customer):
        row = self.loyalty.get(customer)
        return LoyaltyCard(customer, row["stamps"], row["free_drinks"]) if row else LoyaltyCard(customer)

    def stock_levels(self):
        return [StockLevel(**row) for row in self.stock.all()]
