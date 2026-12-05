import asyncio

from kitchen import client, server


async def ask(*drinks: str) -> list[str]:
    """Start the kitchen server on a free port (port 0 lets the computer choose), and order these drinks."""
    kitchen = await asyncio.start_server(server.handle, server.HOST, 0)
    port = kitchen.sockets[0].getsockname()[1]
    async with kitchen:
        return [await client.order(drink, port) for drink in drinks]


def test_the_kitchen_server_makes_drinks_and_refuses_others():
    assert asyncio.run(ask("latte", "milkshake")) == ["READY latte", "SORRY we don't make milkshake"]
