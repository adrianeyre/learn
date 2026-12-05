"""python -m cafe ask "QUESTION": ask the "Ask the Café" assistant a question, the way the ordering app would.

The app sends two messages: a system prompt saying who the assistant is and how to answer, then the customer's
question. The options change what goes into the system prompt.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from .checks import check_answer
from .common import SYSTEM_PROMPT, ask_model, content_of, menu

HELP = 'Ask the "Ask the Café" assistant a question, as the ordering app would.'


def add_arguments(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("prompt", help="what the customer asks")
    parser.add_argument("--system", help="use this system prompt instead of the app's usual one")
    parser.add_argument("--raw", action="store_true", help="print the API's whole JSON reply, not just the answer")
    parser.add_argument("--grounded", action="store_true", help="put the menu's facts in the system prompt")
    parser.add_argument(
        "--allow-unknown", action="store_true", help="tell the assistant it may say it doesn't know"
    )
    parser.add_argument("--check", action="store_true", help="check the answer's allergen claims against the menu")
    parser.add_argument("--docs", type=Path, help="put this document in the system prompt (retrieval)")


def menu_facts() -> str:
    """One line per menu item: its name, price and allergens."""
    lines = []
    for item in menu():
        allergens = ", ".join(item["allergens"]) or "none"
        lines.append(f"- {item['name']} (£{item['price']:.2f}): allergens: {allergens}")
    return "\n".join(lines)


def system_prompt(args: argparse.Namespace) -> str:
    system = args.system or SYSTEM_PROMPT
    if args.grounded:
        system += "\n\nAnswer only from these menu facts:\n" + menu_facts()
    if args.allow_unknown:
        system += "\nIf the facts don't answer the question, say you don't know and suggest asking a member of staff."
    if args.docs:
        system += f"\n\nHere is a document from the café ({args.docs.name}):\n" + args.docs.read_text(encoding="utf-8")
    return system


def run(args: argparse.Namespace) -> int:
    messages = [{"role": "system", "content": system_prompt(args)}, {"role": "user", "content": args.prompt}]
    reply = ask_model(messages)
    if args.raw:
        print(json.dumps(reply, indent=2, ensure_ascii=False))
        return 0
    answer = content_of(reply)
    print(answer)
    if args.check:
        problems = check_answer(args.prompt, answer)
        for problem in problems:
            print(f"Check failed: {problem}")
        if problems:
            print("Don't show this answer to the customer.")
            return 1
        print("Check passed: no allergen claims contradict the menu.")
    return 0
