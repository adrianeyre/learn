"""Jobs whose steps are known in advance don't need an agent.

- `stock_note`: a **fixed workflow**. Code decides the steps, and the model only writes the words.
- `reorder`: **plain code**. No model at all: quicker, free, and the same every time.
"""

import practice_model as model

from . import tools
from .shop import Shop

NOTE = "Write one short, cheerful line for the café's counter board about this: {item}, {left} left today."
LOW = 5  # reorder anything with fewer than this left
TOP_UP_TO = 20


def stock_note(item: str, shop: Shop | None = None) -> str:
    stock = tools.check_stock(shop or Shop(), item)  # step 1, always: code checks the stock
    if "error" in stock:
        return stock["error"]
    prompt = NOTE.format(item=item, left=stock["left"])  # step 2, always: the model writes the line
    return model.chat([{"role": "user", "content": prompt}])["choices"][0]["message"]["content"]


def reorder(shop: Shop | None = None) -> list[tuple[str, int]]:
    shop = shop or Shop()
    for item, left in shop.stock.items():
        if left < LOW:
            tools.reorder_stock(shop, item, TOP_UP_TO - left)
    return shop.reorders
