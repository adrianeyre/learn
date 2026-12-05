"""Lesson 4: the café's MCP server, over stdio, with the official MCP Python SDK."""

import asyncio

from cafe import mcp_client
from cafe.responses import LEMON


def test_the_server_lists_its_tools_resources_and_prompts():
    tools = asyncio.run(mcp_client.describe("tools"))
    assert [line.split("(")[0] for line in tools] == [
        "get_menu",
        "check_stock",
        "find_table",
        "book_table",
        "place_order",
    ]
    assert asyncio.run(mcp_client.describe("resources"))[1].startswith("cafe://opening-hours")
    assert asyncio.run(mcp_client.describe("prompts"))[0].startswith("party_order(people, time)")


def test_tools_and_resources_work_through_the_server():
    assert asyncio.run(mcp_client.call("check_stock", {"item": "scone"})) == {"item": "scone", "left": 2}
    assert asyncio.run(mcp_client.read("cafe://opening-hours")) == "Open every day from 08:00 to 21:00."


def test_the_agent_can_use_the_servers_tools():
    from helpers import quiet

    result = asyncio.run(
        mcp_client.with_tools(lambda defs, call: quiet(definitions=defs, call_tool=call).run(LEMON))
    )
    assert "3 slices" in result.answer
