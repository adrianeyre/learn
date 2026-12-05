"""The Practice Model: a scripted stand-in for a large language model (ADR 0023).

It answers in the same shape as real chat APIs (messages in; a message, tool calls and token usage out), but every
reply is **authored**: a Course registers a reply for each prompt its Lessons use, and the Practice Model looks it
up. So it is free, works offline and gives the same output every run, which is what lets a Terminal Lab show exactly
what you'll see. Any other prompt gets an explained fallback.

A Course authors a reply with the `authored` decorator. The function gets a `Turn` (the prompt, the tools on offer
and every tool result so far) and returns `say(...)`, `call(...)` or `structured(...)`:

    @authored("Is there any lemon cake left?")
    def lemon_cake(turn):
        if not turn.results:
            return call("check_stock", item="lemon cake")
        return say(f"Yes, there are {turn.last().data['left']} slices left.")
"""

import json
import random
import re
from collections.abc import Callable
from dataclasses import dataclass, field

from . import tokens

NAME = "practice-model"
CONTEXT_WINDOW = 2600  # the most tokens one request may hold, like a real model's context window

# Simulated latency, so timings are the same on every computer: a fixed start, then time to read the prompt and
# to write each token of the reply.
START_MS = 250
READ_MS_PER_20_TOKENS = 1
WRITE_MS_PER_TOKEN = 12


class ContextWindowExceeded(Exception):
    """The request is longer than the model can read at once."""


@dataclass
class ToolResult:
    """One tool call the model made, and what came back."""

    name: str
    args: dict
    data: object  # the result, parsed from JSON when it is JSON

    @property
    def error(self) -> str | None:
        return self.data.get("error") if isinstance(self.data, dict) else None


@dataclass
class Turn:
    """Everything an authored reply can look at."""

    prompt: str  # the latest user message
    system: str  # the system prompt
    tools: dict[str, dict]  # the tools on offer: name → definition
    results: list[ToolResult]  # tool calls made since the latest user message, oldest first
    messages: list[dict]
    temperature: float
    rng: random.Random

    def offers(self, name: str) -> bool:
        return name in self.tools

    def described(self, name: str, *words: str) -> bool:
        """True if the tool is on offer and its description mentions every word."""
        text = (self.tools.get(name, {}).get("description") or "").lower()
        return name in self.tools and all(word.lower() in text for word in words)

    def last(self, name: str | None = None) -> ToolResult | None:
        for result in reversed(self.results):
            if name is None or result.name == name:
                return result
        return None

    def called(self, name: str) -> list[ToolResult]:
        return [r for r in self.results if r.name == name]

    def choose(self, options: list):
        """Picks one option. At temperature 0 it's always the first; higher temperatures make the others likelier."""
        if self.temperature <= 0 or len(options) == 1:
            return options[0]
        weights = [1.0] + [self.temperature] * (len(options) - 1)
        return self.rng.choices(options, weights=weights)[0]


@dataclass
class Reply:
    content: str | None = None
    tool_calls: list[tuple[str, dict]] = field(default_factory=list)


def say(text: str) -> Reply:
    """An answer in words: the model has finished."""
    return Reply(content=text)


def call(tool: str, /, **args) -> Reply:
    """Ask for one tool call."""
    return Reply(tool_calls=[(tool, args)])


def calls(*pairs: tuple[str, dict]) -> Reply:
    """Ask for several tool calls at once."""
    return Reply(tool_calls=list(pairs))


def structured(value) -> Reply:
    """An answer as JSON, for structured output."""
    return Reply(content=json.dumps(value))


Author = Callable[[Turn], Reply]
_EXACT: dict[str, Author] = {}
_PREFIX: list[tuple[str, Author]] = []


def normalise(text: str) -> str:
    """Prompts match whatever the case, spacing, curly quotes or full stop at the end."""
    text = text.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    return re.sub(r"\s+", " ", text).strip().rstrip(".!").lower()


def authored(prompt: str | None = None, *, prefix: str | None = None):
    """Registers the reply to a prompt (or to any prompt starting with `prefix`)."""

    def register(author: Author) -> Author:
        if prompt is not None:
            _EXACT[normalise(prompt)] = author
        if prefix is not None:
            _PREFIX.append((normalise(prefix), author))
        return author

    return register


def known_prompts() -> list[str]:
    """Every prompt with an authored reply, as registered (normalised)."""
    return sorted(_EXACT)


def has_reply(prompt: str) -> bool:
    key = normalise(prompt)
    return key in _EXACT or any(key.startswith(p) for p, _ in _PREFIX)


def fallback(turn: Turn) -> Reply:
    return say(
        "(Practice Model) I don't have an authored reply for that prompt. I'm a stand-in for a real model, so I only "
        "know the prompts the Lessons use: see README.md. To try any prompt, point me at a real model with "
        "PRACTICE_MODEL_URL."
    )


def _turn(messages: list[dict], tools: list[dict] | None, temperature: float, seed: int) -> Turn:
    system = "\n".join(m["content"] for m in messages if m["role"] == "system")
    last_user = max((i for i, m in enumerate(messages) if m["role"] == "user"), default=-1)
    prompt = messages[last_user]["content"] if last_user >= 0 else ""
    asked: dict[str, tuple[str, dict]] = {}
    results: list[ToolResult] = []
    for message in messages[last_user + 1 :]:
        for tool_call in message.get("tool_calls") or []:
            fn = tool_call["function"]
            asked[tool_call["id"]] = (fn["name"], json.loads(fn["arguments"] or "{}"))
        if message["role"] == "tool":
            name, args = asked.get(message["tool_call_id"], ("?", {}))
            try:
                data = json.loads(message["content"])
            except ValueError:
                data = message["content"]
            results.append(ToolResult(name, args, data))
    offered = {t["function"]["name"]: t["function"] for t in tools or []}
    return Turn(prompt, system, offered, results, messages, temperature, random.Random(seed))


def chat(
    messages: list[dict],
    tools: list[dict] | None = None,
    *,
    temperature: float = 0.0,
    seed: int = 0,
    response_format: dict | None = None,
) -> dict:
    """One model call. Returns a chat completion in the shape real chat APIs use."""
    prompt_tokens = tokens.count_messages(messages, tools)
    if prompt_tokens > CONTEXT_WINDOW:
        raise ContextWindowExceeded(
            f"this request is {prompt_tokens:,} tokens, more than the Practice Model's "
            f"{CONTEXT_WINDOW:,}-token context window"
        )
    turn = _turn(messages, tools, temperature, seed)
    key = normalise(turn.prompt)
    author = _EXACT.get(key) or next((a for p, a in _PREFIX if key.startswith(p)), fallback)
    reply = author(turn)

    message: dict = {"role": "assistant", "content": reply.content}
    completion_tokens = tokens.count(reply.content or "")
    if reply.tool_calls:
        made = sum(len(m.get("tool_calls") or []) for m in messages)
        message["tool_calls"] = []
        for n, (name, args) in enumerate(reply.tool_calls, start=made + 1):
            arguments = json.dumps(args)
            message["tool_calls"].append(
                {"id": f"call_{n}", "type": "function", "function": {"name": name, "arguments": arguments}}
            )
            completion_tokens += tokens.count(name) + tokens.count(arguments)
    latency = START_MS + prompt_tokens // 20 * READ_MS_PER_20_TOKENS + completion_tokens * WRITE_MS_PER_TOKEN
    return {
        "id": f"pm-{sum(m['role'] == 'assistant' for m in messages) + 1}",
        "object": "chat.completion",
        "model": NAME,
        "choices": [
            {"index": 0, "message": message, "finish_reason": "tool_calls" if reply.tool_calls else "stop"}
        ],
        "usage": {
            "prompt_tokens": prompt_tokens,
            "completion_tokens": completion_tokens,
            "total_tokens": prompt_tokens + completion_tokens,
        },
        "latency_ms": latency,
    }
