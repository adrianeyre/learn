import pytest

from cafe.shop import Shop, ShopError


def test_the_same_request_never_orders_twice():
    shop = Shop()
    first = shop.place_order("Sam", {"tea": 1}, request_id="r1")
    assert shop.place_order("Sam", {"tea": 1}, request_id="r1") == first
    assert shop.till == ["order O-1101 for Sam: 1 × tea, £2.20"]


def test_an_order_is_refunded_only_once():
    shop = Shop()
    shop.refund("O-1001", 320)
    with pytest.raises(ShopError, match="£0.00 left"):
        shop.refund("O-1001", 320)


def test_a_saved_shop_lasts_between_runs(tmp_path):
    Shop(tmp_path / "shop.json").place_order("Sam", {"tea": 1})
    assert Shop(tmp_path / "shop.json").left("tea") == 49
