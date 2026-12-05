"""The new Stock service runs alongside the old Supplies module, and must agree with it before it takes over."""

from cafe.router import service_for
from conftest import Client


def test_the_new_stock_service_agrees_with_the_old_supplies_module(running):
    cafe = Client(running.url)
    cafe.post("/orders", {"customer": "C42", "items": ["latte", "croissant", "croissant"]})
    cafe.post("/orders", {"customer": "C7", "items": ["espresso"]})
    old = Client(running.services["cafe"].url).get("/stock")
    new = Client(running.services["stock"].url).get("/stock")
    assert old == new == (200, {"milk_ml": 4750, "coffee_g": 964, "croissants": 3, "reorder": ["croissants"]})


def test_stock_counts_each_order_once_even_if_the_event_arrives_twice(running):
    stock = Client(running.services["stock"].url)
    for _ in range(2):
        stock.post("/events", {"type": "order-placed", "order_id": 99, "items": ["croissant"]})
    assert stock.get("/stock")[1]["croissants"] == 4


def test_the_router_sends_get_stock_to_the_new_service_and_everything_else_to_the_cafe():
    assert service_for("GET", "/stock") == "stock"
    assert service_for("GET", "/menu") == service_for("POST", "/orders") == "cafe"
