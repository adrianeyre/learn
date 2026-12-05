import asyncio

from kitchen import async_kitchen


def test_the_async_kitchen_makes_every_order(capsys):
    asyncio.run(async_kitchen.main())
    out = capsys.readouterr().out
    for number in range(1, 7):
        assert f"order {number}: " in out
    assert "Milk left: 14 " in out
