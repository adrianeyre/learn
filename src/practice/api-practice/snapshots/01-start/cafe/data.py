"""The café's menu, customers and a few orders to start with. Everything lives in memory, so restarting the
server starts again from here."""

MENU = {
    "latte": {"name": "Latte", "price": 3.20, "cost_price": 0.61},
    "flat-white": {"name": "Flat white", "price": 3.40, "cost_price": 0.64},
    "tea": {"name": "Tea", "price": 2.20, "cost_price": 0.12},
    "hot-chocolate": {"name": "Hot chocolate", "price": 3.00, "cost_price": 0.58},
    "croissant": {"name": "Croissant", "price": 2.60, "cost_price": 0.85},
    "muffin": {"name": "Blueberry muffin", "price": 2.80, "cost_price": 0.90},
}

CUSTOMERS = {
    "C7": {"name": "Priya Shah", "email": "priya@example.com"},
    "C42": {"name": "Sam Okafor", "email": "sam@example.com"},
}


def starting_orders():
    return {
        1: {
            "id": 1,
            "customer": "C42",
            "items": ["latte", "croissant"],
            "status": "collected",
            "created": "02/03/2026 08:15",
        },
        2: {"id": 2, "customer": "C7", "items": ["tea"], "status": "collected", "created": "02/03/2026 08:32"},
        3: {"id": 3, "customer": "C42", "items": ["flat-white"], "status": "brewing", "created": "02/03/2026 09:05"},
    }
