"""Builds the real till. The one place that chooses which parts the café uses."""

from cafe.discounts import ALL_DISCOUNTS
from cafe.menu import Menu
from cafe.orders import OrderService
from cafe.pricing import PriceCalculator
from cafe.receipts import TillPrinter


def build_order_service():
    menu = Menu()
    return OrderService(menu, PriceCalculator(menu, ALL_DISCOUNTS), TillPrinter())
