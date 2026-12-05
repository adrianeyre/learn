"""Stock's rules: the same as Supplies', rewritten in a service of its own. Each order is only counted once."""

from cafe.stock.store import StockStore


class Stock:
    def __init__(self, db):
        self.store = StockStore(db)

    def order_placed(self, order_id, item_ids):
        """Take each item's ingredients out of stock. Safe to receive the same order twice."""
        if self.store.already_counted(order_id):
            return
        self.store.mark_counted(order_id)
        for item in item_ids:
            for ingredient, amount in self.store.recipe(item):
                self.store.take(ingredient, amount)

    def levels(self):
        rows = self.store.levels()
        report = {row["ingredient"]: row["amount"] for row in rows}
        report["reorder"] = [row["ingredient"] for row in rows if row["amount"] < row["reorder_below"]]
        return report
