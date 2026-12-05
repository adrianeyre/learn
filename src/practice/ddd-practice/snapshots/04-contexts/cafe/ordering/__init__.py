"""Ordering: the counter. Customers place Orders for Menu Items. This is Ordering's front door."""

from cafe.ordering.menu import MENU
from cafe.ordering.till import Till

__all__ = ["MENU", "Till"]
