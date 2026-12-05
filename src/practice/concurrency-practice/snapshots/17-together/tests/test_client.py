import asyncio
import re

import pytest

from kitchen import client, server


async def order_all(drinks: list[str], gather: bool) -> None:
    kitchen = await asyncio.start_server(server.handle, server.HOST, 0)
    port = kitchen.sockets[0].getsockname()[1]
    async with kitchen:
        await client.order_all(drinks, port, gather=gather)


@pytest.mark.parametrize("gather", [False, True])
def test_every_drink_is_ordered_at_once_and_a_slow_one_is_given_up(capsys, gather):
    asyncio.run(order_all(["latte", "tea", "cold brew", "milkshake"], gather))
    lines = capsys.readouterr().out.splitlines()
    assert float(re.match(r"4 drinks: ([\d.]+)s on the clock", lines[0]).group(1)) == 1.0
    assert lines[1:] == ["READY latte", "READY tea", "GAVE UP on cold brew after 1s", "SORRY we don't make milkshake"]
