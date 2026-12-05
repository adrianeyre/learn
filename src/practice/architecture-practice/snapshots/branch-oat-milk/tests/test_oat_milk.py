"""Oat milk: 30p extra on any drink with milk, taken from its own stock."""


def test_oat_milk_costs_30p_more_and_uses_oat_milk_from_stock(cafe):
    status, order = cafe.post("/orders", {"customer": "C42", "items": ["latte", "croissant"], "milk": "oat"})
    assert (status, order["milk"], order["total"]) == (201, "oat", "£6.10")
    _, stock = cafe.get("/stock")
    assert (stock["milk_ml"], stock["oat_ml"]) == (5000, 1750)
