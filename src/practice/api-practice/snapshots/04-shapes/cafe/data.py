"""The café's menu, customers and a few orders to start with. Everything lives in memory, so restarting the
server starts again from here. Prices are whole pence, so they always add up exactly."""

from datetime import UTC, datetime

MENU = {
    "latte": {"name": "Latte", "price_pence": 320, "cost_pence": 61},
    "flat-white": {"name": "Flat white", "price_pence": 340, "cost_pence": 64},
    "tea": {"name": "Tea", "price_pence": 220, "cost_pence": 12},
    "hot-chocolate": {"name": "Hot chocolate", "price_pence": 300, "cost_pence": 58},
    "croissant": {"name": "Croissant", "price_pence": 260, "cost_pence": 85},
    "muffin": {"name": "Blueberry muffin", "price_pence": 280, "cost_pence": 90},
}

CUSTOMERS = {
    "C7": {"name": "Priya Shah", "email": "priya@example.com"},
    "C42": {"name": "Sam Okafor", "email": "sam@example.com"},
}


def at(hour: int, minute: int) -> datetime:
    return datetime(2026, 3, 2, hour, minute, tzinfo=UTC)


def starting_orders():
    return {
        1: {
            "id": 1,
            "customer_id": "C42",
            "lines": [{"item_id": "latte", "quantity": 1}, {"item_id": "croissant", "quantity": 1}],
            "status": "collected",
            "placed_at": at(8, 15),
            "till": "T1",
        },
        2: {
            "id": 2,
            "customer_id": "C7",
            "lines": [{"item_id": "tea", "quantity": 1}],
            "status": "collected",
            "placed_at": at(8, 32),
            "till": "T2",
        },
        3: {
            "id": 3,
            "customer_id": "C42",
            "lines": [{"item_id": "flat-white", "quantity": 1}],
            "status": "brewing",
            "placed_at": at(9, 5),
            "till": "T1",
        },
    }
