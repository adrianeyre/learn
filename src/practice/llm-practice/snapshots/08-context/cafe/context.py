"""python -m cafe context: a long conversation meets the context window.

The context window is everything the model can see at once: the system prompt, every message so far and its own
reply, counted in tokens. The app sends the whole conversation every time, because the model remembers nothing
between calls. When the conversation grows past the window, something has to give.

data/conversation.json is one customer's long chat. Their nut allergy is mentioned once, near the start.
"""

from __future__ import annotations

import argparse
import json
from typing import Any

from practice_model import CONTEXT_WINDOW, ContextWindowExceeded, count_tokens

from .common import DATA, SYSTEM_PROMPT, ask_model, content_of
STRATEGIES = ["trim"]
REPLY_ROOM = 100  # tokens kept free for the reply: the window holds the reply too
HELP = "Send a long conversation, and see what happens when it outgrows the context window."
SUMMARY_PROMPT = (
    "Summarise the conversation so far in two sentences, keeping anything we must remember about the customer."
)


def conversation() -> list[dict[str, Any]]:
    data = json.loads((DATA / "conversation.json").read_text(encoding="utf-8"))
    return [{"role": "system", "content": SYSTEM_PROMPT}, *data["messages"]]


def tokens_in(messages: list[dict[str, Any]]) -> int:
    return sum(count_tokens(m["content"]) for m in messages)


def short(text: str, width: int = 44) -> str:
    return text if len(text) <= width else text[: width - 3] + "..."


def show_table(messages: list[dict[str, Any]]) -> None:
    print(f"{'#':>3}  {'role':<9} {'tokens':>6} {'total':>6}  message")
    total = 0
    for number, message in enumerate(messages):
        total += count_tokens(message["content"])
        print(
            f"{number:>3}  {message['role']:<9} {count_tokens(message['content']):>6} {total:>6}  "
            f"{short(message['content'])}"
        )


def trim(messages: list[dict[str, Any]]) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Keep the system prompt and the newest messages that fit, leaving room for the reply; return (kept, dropped)."""
    system, rest = messages[0], list(messages[1:])
    dropped = []
    while tokens_in([system, *rest]) > CONTEXT_WINDOW - REPLY_ROOM:
        dropped.append(rest.pop(0))
    return [system, *rest], dropped


def add_arguments(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("--strategy", choices=STRATEGIES, help="how to make the conversation fit")


def run(args: argparse.Namespace) -> int:
    messages = conversation()
    print(f"Context window: {CONTEXT_WINDOW} tokens, with {REPLY_ROOM} kept free for the reply")
    show_table(messages)
    total = tokens_in(messages)
    print(f"The conversation is {total} tokens: {total - CONTEXT_WINDOW} more than the window holds.")
    if args.strategy is None:
        try:
            ask_model(messages)
        except ContextWindowExceeded as error:
            print(f"Sent as it is, the model refuses: {error}")
            return 1
        return 0
    kept, dropped = trim(messages)
    print(f"Strategy {args.strategy}: dropped {len(dropped)} messages ({tokens_in(dropped)} tokens), sent {len(kept)} ({tokens_in(kept)} tokens).")
    if any("allergy" in m["content"] for m in dropped) and not any("allergy" in m["content"] for m in kept):
        print("The customer's nut allergy is no longer in the context window.")
    print(f'Reply: "{content_of(ask_model(kept))}"')
    return 0
