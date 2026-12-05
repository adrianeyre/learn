"""Ordering's domain events."""

from dataclasses import dataclass


@dataclass(frozen=True)
class OrderPlaced:
    """A domain event: an Order was placed at the counter.

    Named in the past tense, because it has already happened and can't be refused. It carries plain values, not
    Ordering's own objects, so the contexts that react to it don't depend on how Ordering works inside.
    """

    order_number: int
    customer: str
    menu_items: tuple  # (Menu Item, how many) pairs, such as (("latte", 2),)
    drinks: int
    total_pence: int
