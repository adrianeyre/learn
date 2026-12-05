"""Loyalty: customers' stamps and free drinks.

This file is Loyalty's public interface. Other modules may use what it exports, and nothing else inside cafe.loyalty.
"""

from cafe.loyalty.client import LoyaltyClient, LoyaltyUnavailable
from cafe.loyalty.http import routes
from cafe.loyalty.service import Loyalty

__all__ = ["Loyalty", "LoyaltyClient", "LoyaltyUnavailable", "routes"]
