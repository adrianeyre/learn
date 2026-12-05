"""The Learn Café's MCP server, built with the official MCP Python SDK.

It offers the café's customer tools, two resources (the menu and opening hours) and one prompt. It talks over
stdio: the host starts it as a child process and they exchange messages through its input and output, so it never
opens a network port. Run it on its own with `python -m cafe mcp serve`, or let `python -m cafe mcp` start it.
"""

import json

from mcp.server.mcpserver import MCPServer

from . import tools
from .shop import CLOSE, OPEN, Shop

server = MCPServer("learn-cafe")
shop = Shop()  # one café for as long as the server runs


@server.tool(description=tools.BY_NAME["get_menu"].description)
def get_menu() -> dict:
    return tools.get_menu(shop)


@server.tool(description=tools.BY_NAME["check_stock"].description)
def check_stock(item: str) -> dict:
    return tools.check_stock(shop, item)


@server.tool(description=tools.BY_NAME["find_table"].description)
def find_table(people: int, time: str) -> dict:
    return tools.find_table(shop, people, time)


@server.tool(description=tools.BY_NAME["book_table"].description)
def book_table(name: str, people: int, time: str) -> dict:
    return tools.book_table(shop, name, people, time)


@server.tool(description=tools.BY_NAME["place_order"].description)
def place_order(customer: str, items: dict[str, int], request_id: str) -> dict:
    return tools.place_order(shop, customer, items, request_id)


@server.resource("cafe://menu", mime_type="application/json")
def menu() -> str:
    """Today's menu, with prices in pence, allergens and whether each item is vegan."""
    return json.dumps(tools.get_menu(shop))


@server.resource("cafe://opening-hours")
def opening_hours() -> str:
    """When the café is open."""
    return f"Open every day from {OPEN} to {CLOSE}."


@server.prompt()
def party_order(people: int, time: str) -> str:
    """A ready-made request for planning a party: food, drinks and a table."""
    return f"Plan a party for {people} people today at {time}: food and drinks for everyone, and a table."


def main() -> None:
    server.run()  # stdio by default
