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


# A morning's orders: (customer, items, status, hour, minute). The newest are still being made.
MORNING = [
    ("C42", "latte croissant", "collected", 8, 15),
    ("C7", "tea", "collected", 8, 32),
    ("C42", "flat-white", "collected", 8, 41),
    ("C7", "latte muffin", "collected", 8, 47),
    ("C42", "tea tea", "collected", 8, 55),
    ("C7", "hot-chocolate", "collected", 9, 2),
    ("C42", "latte", "collected", 9, 10),
    ("C7", "flat-white croissant", "collected", 9, 18),
    ("C42", "muffin", "collected", 9, 26),
    ("C7", "latte latte", "collected", 9, 31),
    ("C42", "tea croissant", "collected", 9, 44),
    ("C7", "hot-chocolate muffin", "collected", 9, 52),
    ("C42", "flat-white", "collected", 10, 3),
    ("C7", "latte", "collected", 10, 11),
    ("C42", "croissant", "collected", 10, 20),
    ("C7", "tea", "collected", 10, 34),
    ("C42", "latte muffin", "collected", 10, 45),
    ("C7", "flat-white", "ready", 10, 58),
    ("C42", "hot-chocolate", "ready", 11, 6),
    ("C7", "latte croissant", "brewing", 11, 14),
    ("C42", "tea", "brewing", 11, 21),
    ("C7", "muffin", "placed", 11, 27),
    ("C42", "flat-white", "placed", 11, 30),
]


def starting_orders():
    orders = {}
    for n, (customer_id, items, status, hour, minute) in enumerate(MORNING, start=1):
        lines = {}
        for item_id in items.split():
            lines[item_id] = lines.get(item_id, 0) + 1
        orders[n] = {
            "id": n,
            "customer_id": customer_id,
            "lines": [{"item_id": i, "quantity": q} for i, q in lines.items()],
            "status": status,
            "placed_at": at(hour, minute),
            "till": "T1" if n % 2 else "T2",
        }
    return orders
