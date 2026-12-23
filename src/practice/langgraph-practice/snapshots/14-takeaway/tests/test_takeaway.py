from cafe import shop
from cafe.takeaway import build


def test_an_order_is_read_priced_and_placed():
    done = build().invoke({"text": "2 teas, please"})
    assert (done["quantity"], done["item"], done["total"]) == (2, "tea", "£4.40")
    assert len(shop.current.till) == 1
