"""Ordering: the menu, and the orders customers place.

This file is Ordering's public interface. Other modules may use what it exports, and nothing else inside cafe.ordering.
"""

from cafe.ordering.http import routes
from cafe.ordering.service import Ordering

__all__ = ["Ordering", "routes"]
