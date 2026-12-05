"""What Supplies does when something happens elsewhere in the café."""

from cafe.supplies.restocking import plan_restock


class SuppliesReactions:
    def __init__(self, stockroom, catalogue):
        self.stockroom = stockroom
        self.catalogue = catalogue

    def when_order_placed(self, event):
        """Supplies' reaction to an OrderPlaced event: use the Ingredients, then restock anything running low."""
        self.stockroom.use(dict(event.menu_items))
        for purchase_order in plan_restock(self.stockroom, self.catalogue):
            self.stockroom.record(purchase_order)
