"""Stock: the new stockroom service, which is taking over from the Supplies module one route at a time (a strangler
fig). It has a database of its own, data/stock.db, and learns about each order from Ordering's order-placed events.

This file is Stock's public interface. Other modules may use what it exports, and nothing else inside cafe.stock.
"""

from cafe.stock.http import routes
from cafe.stock.service import Stock

__all__ = ["Stock", "routes"]
