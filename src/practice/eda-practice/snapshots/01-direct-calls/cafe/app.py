from cafe.kitchen import Kitchen
from cafe.loyalty import Loyalty
from cafe.stock import Stock
from cafe.till import Till


def build_cafe():
    """Makes every part of the café and wires them together."""
    kitchen, stock, loyalty = Kitchen(), Stock(), Loyalty()
    till = Till(kitchen, stock, loyalty)
    return {"till": till, "kitchen": kitchen, "stock": stock, "loyalty": loyalty}
