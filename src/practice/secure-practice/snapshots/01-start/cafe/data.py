"""The café's menu, accounts and a few orders to start with. Everything lives in memory, so restarting the server
starts again from here. Prices are whole pence, so they always add up exactly."""

from datetime import UTC, datetime

# id: (name, price in pence, on the menu yet?)
MENU = {
    "latte": ("Latte", 320, True),
    "flat-white": ("Flat white", 340, True),
    "tea": ("Tea", 220, True),
    "hot-chocolate": ("Hot chocolate", 300, True),
    "croissant": ("Croissant", 260, True),
    "muffin": ("Blueberry muffin", 280, True),
    # A secret until it launches in October, so it isn't on the menu yet.
    "pumpkin-spice-latte": ("Pumpkin spice latte", 380, False),
}

# Demo accounts, so you can log in and practise: (id, email, name, role, password). A real café would never
# keep passwords in its code; these are like the test data in a test.
ACCOUNTS = [
    ("C42", "sam@example.com", "Sam Okafor", "customer", "sunshine1"),
    ("C7", "priya@example.com", "Priya Shah", "customer", "sunshine1"),
    ("S1", "martin@example.com", "Martin", "staff", "flat-white-forever"),
]

# This morning's orders: (customer, items, note, status, hour, minute).
MORNING = [
    ("C42", "latte croissant", "", "collected", 8, 15),
    ("C7", "tea", "Oat milk, please", "collected", 8, 32),
    ("C42", "flat-white", "", "ready", 9, 10),
    ("C7", "latte muffin", "Warm the muffin, please", "placed", 9, 18),
]


def starting_orders():
    orders = {}
    for n, (customer_id, items, note, status, hour, minute) in enumerate(MORNING, start=1):
        lines = {}
        for item_id in items.split():
            lines[item_id] = lines.get(item_id, 0) + 1
        orders[n] = {
            "id": n,
            "customer_id": customer_id,
            "lines": [{"item_id": i, "quantity": q} for i, q in lines.items()],
            "note": note,
            "status": status,
            "placed_at": datetime(2026, 3, 16, hour, minute, tzinfo=UTC),
        }
    return orders
