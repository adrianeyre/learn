"""What the café sells. Prices are in pence, so £3.20 is 320."""

MENU = {
    "espresso": 250,
    "latte": 320,
    "tea": 200,
    "scone": 280,
    "croissant": 260,
}


def money(pence):
    return f"£{pence // 100}.{pence % 100:02d}"


def check(items):
    for item in items:
        if item not in MENU:
            raise ValueError(f"{item} is not on the menu")
