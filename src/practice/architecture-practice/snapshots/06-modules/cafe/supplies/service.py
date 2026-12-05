"""Supplies' rules: each item sold uses up its recipe, and low stock is flagged for reordering."""

from cafe.supplies.store import StockStore


class Supplies:
    def __init__(self, db):
        self.stock = StockStore(db)

    def use(self, item_ids):
        """Called when an order is placed: take each item's ingredients out of stock."""
        for item in item_ids:
            for ingredient, amount in self.stock.recipe(item):
                self.stock.take(ingredient, amount)

    def levels(self):
        rows = self.stock.levels()
        report = {row["ingredient"]: row["amount"] for row in rows}
        report["reorder"] = [row["ingredient"] for row in rows if row["amount"] < row["reorder_below"]]
        return report
