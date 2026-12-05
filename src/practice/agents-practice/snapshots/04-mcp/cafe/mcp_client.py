"""An MCP client: starts the café's MCP server as a child process and talks to it over stdio."""

import asyncio
import json
import sys
from collections.abc import Awaitable, Callable
from pathlib import Path

from mcp import Client, StdioServerParameters
from mcp.client.stdio import stdio_client

# The host starts the server as a child process, from the practice repository's folder.
SERVER = StdioServerParameters(
    command=sys.executable, args=["-m", "cafe", "mcp", "serve"], cwd=str(Path(__file__).parent.parent)
)


def connect() -> Client:
    return Client(stdio_client(SERVER))


def as_definitions(listed) -> list[dict]:
    """MCP tool descriptions, in the shape chat APIs expect."""
    return [
        {"type": "function", "function": {"name": t.name, "description": t.description, "parameters": t.input_schema}}
        for t in listed.tools
    ]


def result_data(result) -> dict:
    if result.structured_content is not None:
        return result.structured_content
    return json.loads(result.content[0].text)


async def describe(what: str) -> list[str]:
    async with connect() as client:
        if what == "tools":
            listed = await client.list_tools()
            return [f"{t.name}({', '.join(t.input_schema['properties'])}): {t.description}" for t in listed.tools]
        if what == "resources":
            listed = await client.list_resources()
            return [f"{r.uri}: {r.description}" for r in listed.resources]
        listed = await client.list_prompts()
        return [f"{p.name}({', '.join(a.name for a in p.arguments)}): {p.description}" for p in listed.prompts]


async def read(uri: str) -> str:
    async with connect() as client:
        return (await client.read_resource(uri)).contents[0].text


async def call(name: str, args: dict) -> dict:
    async with connect() as client:
        return result_data(await client.call_tool(name, args))


async def with_tools(work: Callable[[list[dict], Callable[[str, dict], dict]], object]) -> Awaitable:
    """Runs `work(definitions, call_tool)` in a thread, with the server's tools, over one connection."""
    async with connect() as client:
        definitions = as_definitions(await client.list_tools())
        loop = asyncio.get_running_loop()

        def call_tool(name: str, args: dict) -> dict:
            future = asyncio.run_coroutine_threadsafe(client.call_tool(name, args), loop)
            return result_data(future.result())

        return await asyncio.to_thread(work, definitions, call_tool)
