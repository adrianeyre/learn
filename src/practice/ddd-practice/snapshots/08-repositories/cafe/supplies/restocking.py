"""Restocking: a domain service that works out what to buy."""

from dataclasses import dataclass

from cafe.supplies.catalogue import Pack


@dataclass(frozen=True)
class PurchaseOrder:
    """A value object: what the café asks its supplier for, such as 2 × box of 12 croissants."""

    ingredient: str
    packs: int
    pack: Pack

    def __str__(self):
        return f"{self.packs} × {self.pack.name}"


def plan_restock(stockroom, catalogue):
    """The Purchase Orders that bring every Ingredient that's running low back up to its Full Level.

    A domain service. It needs two things that know nothing about each other: the Stockroom, which knows what's
    left, and the Catalogue, which knows how the supplier packs each Ingredient. Neither of them should own this
    work, so it lives in a service of its own. It has no state: the same Stockroom and Catalogue always give the
    same plan.
    """
    purchase_orders = []
    for ingredient in stockroom.running_low():
        pack = catalogue[ingredient]
        shortfall = stockroom.shortfall(ingredient)
        packs = -(-shortfall.amount // pack.size.amount)  # whole packs, rounded up
        purchase_orders.append(PurchaseOrder(ingredient, packs, pack))
    return purchase_orders
