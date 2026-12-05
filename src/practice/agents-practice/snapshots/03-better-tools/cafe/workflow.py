"""A fixed workflow: code decides the steps, and the model only writes the words."""

import practice_model as model

from . import tools
from .shop import Shop

NOTE = "Write one short, cheerful line for the café's counter board about this: {item}, {left} left today."


def stock_note(item: str, shop: Shop | None = None) -> str:
    stock = tools.check_stock(shop or Shop(), item)  # step 1, always: code checks the stock
    if "error" in stock:
        return stock["error"]
    prompt = NOTE.format(item=item, left=stock["left"])  # step 2, always: the model writes the line
    return model.chat([{"role": "user", "content": prompt}])["choices"][0]["message"]["content"]

