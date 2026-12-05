import asyncio
import re

import pytest

from kitchen import async_kitchen
from kitchen.orders import Order


def test_the_async_kitchen_makes_every_order_in_the_time_of_one(capsys):
    asyncio.run(async_kitchen.main())
    out = capsys.readouterr().out
    for number in range(1, 7):
        assert f"order {number}: " in out
    assert "Milk left: 14 " in out
    assert float(re.search(r"6 orders: ([\d.]+)s on the clock", out).group(1)) < 1.0
    assert "Longest the clock stopped ticking: 0.0s" in out


def test_a_drink_the_cafe_doesnt_make_raises():
    with pytest.raises(ValueError, match="order 7: we don't make milkshake"):
        asyncio.run(async_kitchen.make_drink(Order(7, "milkshake"), {"milk": 1}))
