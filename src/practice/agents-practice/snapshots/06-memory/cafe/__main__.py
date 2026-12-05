"""python -m cafe: the "Ask the Café" assistant, its agent and the tools around it. See README.md."""

import argparse
import asyncio
import json
import sys
from pathlib import Path

import practice_model as model

from . import memory, planner, tools, workflow
from . import responses  # noqa: F401  (the Practice Model's authored replies for this café)
from .agent import SYSTEM, Agent
from .shop import changes

ASK_SYSTEM = (
    'You are "Ask the Café", the Learn Café\'s assistant. Answer briefly and kindly from what you know about the '
    "café."
)


def ask(args) -> int:
    """One model call, no tools: the assistant as it was before it became an agent."""
    messages = [{"role": "system", "content": ASK_SYSTEM}, {"role": "user", "content": args.question}]
    print(f"Ask the Café: {model.chat(messages)['choices'][0]['message']['content']}")
    return 0


def note(args) -> int:
    print(workflow.stock_note(args.item))
    return 0


def agent(args) -> int:
    if args.plan:
        print(f"Ask the Café: {planner.plan_and_act(args.goal)}")
        return 0
    options = dict(max_steps=args.max_steps, temperature=args.temperature, seed=args.seed, flaky=set(args.flaky))
    if args.mcp:
        from . import mcp_client

        result = asyncio.run(
            mcp_client.with_tools(lambda defs, call: Agent(definitions=defs, call_tool=call, **options).run(args.goal))
        )
        made = []
    else:
        runner = Agent(**options)
        try:
            result = runner.run(args.goal)
        except model.ContextWindowExceeded as full:
            print(f"Error: {full}")
            return 1
        made = changes(runner.shop)
    if result.stopped == "answered":
        print(f"Ask the Café: {result.answer}")
    else:
        print(f"Stopped: reached the {result.stopped} before an answer.")
    for change in made:
        print(f"  changed: {change}")
    return 0


def list_tools(args) -> int:
    for name in tools.NAMES:
        tool = tools.BY_NAME[name]
        inputs = ", ".join(tool.parameters["properties"])
        print(f"{name}({inputs}){'  [changes things]' if tool.changes_things else ''}\n    {tool.description}")
    return 0


def chat(args) -> int:
    """Replays a conversation from a file, one customer message per line, keeping memory between turns."""
    long_term = memory.LongTermMemory(args.customer)
    agent = Agent(show=lambda _: None, extra_tools={"remember": long_term.tool()})
    history: list[dict] = []
    state: dict = {"customer": args.customer}
    for line in Path(args.file).read_text().splitlines():
        if not line.strip():
            continue
        print(f"{args.customer}: {line}")
        facts = long_term.facts()
        system = (
            SYSTEM
            + (f"\nWhat you remember about this customer: {'; '.join(facts)}" if facts else "")
            + f"\nWorking state: {json.dumps(state)}"
        )
        try:
            result = agent.run(line, history, system=system)
        except model.ContextWindowExceeded as full:
            print(f"Error: {full}")
            return 1
        for name, data in _tool_results(result.messages):
            memory.update_state(state, name, data)
        print(f"Ask the Café: {result.answer}")
        before = len(result.messages) - 1
        history = memory.fit(result.messages[1:])
        summarised = " (older turns summarised)" if len(history) < before else ""
        print(f"    history: {memory.history_tokens(history):,} tokens{summarised}")
    print(f"Working state: {json.dumps(state)}")
    return 0


def _tool_results(messages: list[dict]):
    names = {c["id"]: c["function"]["name"] for m in messages for c in m.get("tool_calls") or []}
    for message in messages:
        if message["role"] == "tool":
            yield names[message["tool_call_id"]], json.loads(message["content"])


def mcp(args) -> int:
    from . import mcp_client, mcp_server

    if args.what == "serve":
        mcp_server.main()
    elif args.what == "read":
        print(asyncio.run(mcp_client.read(args.target)))
    elif args.what == "call":
        print(json.dumps(asyncio.run(mcp_client.call(args.target, json.loads(args.arguments or "{}")))))
    else:
        for line in asyncio.run(mcp_client.describe(args.what)):
            print(line)
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="python -m cafe", description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)

    p = commands.add_parser("ask", help="ask the assistant one question: one model call, no tools")
    p.add_argument("question")
    p.set_defaults(run=ask)

    p = commands.add_parser("note", help="a fixed workflow: check an item's stock, then write a counter note")
    p.add_argument("item")
    p.set_defaults(run=note)

    p = commands.add_parser("agent", help="give the agent a goal")
    p.add_argument("goal")
    p.add_argument("--max-steps", type=int, default=6)
    p.add_argument("--temperature", type=float, default=0.0)
    p.add_argument("--seed", type=int, default=0)
    p.add_argument("--flaky", action="append", default=[], metavar="TOOL", help="make TOOL's first call time out")
    p.add_argument("--mcp", action="store_true", help="use the tools from the café's MCP server")
    p.add_argument("--plan", action="store_true", help="plan first, then act")
    p.set_defaults(run=agent)

    commands.add_parser("tools", help="list the agent's tools").set_defaults(run=list_tools)

    p = commands.add_parser("chat", help="replay a conversation, one customer message per line")
    p.add_argument("customer")
    p.add_argument("file")
    p.set_defaults(run=chat)


    p = commands.add_parser("mcp", help="talk to the café's MCP server")
    p.add_argument("what", choices=["tools", "resources", "prompts", "read", "call", "serve"])
    p.add_argument("target", nargs="?")
    p.add_argument("arguments", nargs="?")
    p.set_defaults(run=mcp)


    args = parser.parse_args(argv)
    return args.run(args)


if __name__ == "__main__":
    sys.exit(main())
