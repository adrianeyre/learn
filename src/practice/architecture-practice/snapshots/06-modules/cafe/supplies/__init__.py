"""Supplies: the stockroom, the recipes that use it up, and what to reorder.

This file is Supplies' public interface. Other modules may use what it exports, and nothing else inside cafe.supplies.
"""

from cafe.supplies.http import routes
from cafe.supplies.service import Supplies

__all__ = ["Supplies", "routes"]
