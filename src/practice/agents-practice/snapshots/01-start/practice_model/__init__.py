"""The Practice Model (ADR 0023): free, offline and the same every run. See README.md in this folder.

    from practice_model import chat
    reply = chat([{"role": "user", "content": "Is there any lemon cake left?"}], tools=[...])
    reply["choices"][0]["message"]       # the answer, or the tool calls the model wants
    reply["usage"]["total_tokens"]       # tokens in and out, as real APIs count them
"""

import hashlib
import math
from collections.abc import Iterator

from . import real, tokens
from .engine import (
    CONTEXT_WINDOW,
    NAME,
    ContextWindowExceeded,
    ToolResult,
    Turn,
    authored,
    call,
    calls,
    has_reply,
    known_prompts,
    normalise,
    say,
    structured,
)
from .engine import chat as _practice_chat

__all__ = [
    "CONTEXT_WINDOW",
    "NAME",
    "ContextWindowExceeded",
    "ToolResult",
    "Turn",
    "authored",
    "call",
    "calls",
    "chat",
    "count_tokens",
    "embed",
    "has_reply",
    "known_prompts",
    "normalise",
    "say",
    "stream",
    "structured",
    "using_real_model",
]


def using_real_model() -> bool:
    """True when PRACTICE_MODEL_URL points the Practice Model at a real model instead."""
    return real.configured()


def chat(
    messages: list[dict],
    tools: list[dict] | None = None,
    *,
    temperature: float = 0.0,
    seed: int = 0,
    response_format: dict | None = None,
) -> dict:
    """One model call: the Practice Model, or a real model if PRACTICE_MODEL_URL is set."""
    if real.configured():
        return real.chat(messages, tools, temperature=temperature, seed=seed, response_format=response_format)
    return _practice_chat(messages, tools, temperature=temperature, seed=seed, response_format=response_format)


def stream(messages: list[dict], **options) -> Iterator[str]:
    """The answer a piece at a time, as streaming APIs send it: one token per chunk."""
    content = chat(messages, **options)["choices"][0]["message"]["content"] or ""
    pieces = tokens.tokenise(content)
    position = 0
    for piece in pieces:
        start = content.index(piece, position)
        yield content[position : start + len(piece)]
        position = start + len(piece)


def count_tokens(text: str) -> int:
    return tokens.count(text)


def embed(text: str, dims: int = 16) -> list[float]:
    """A fixed embedding: texts that share words point the same way. The same vector on every computer."""
    vector = [0.0] * dims
    for word in tokens.tokenise(text.lower()):
        if not word.isalnum():
            continue
        digest = hashlib.sha256(word.encode()).digest()
        vector[digest[0] % dims] += 1.0 if digest[1] % 2 else -1.0
    length = math.sqrt(sum(v * v for v in vector)) or 1.0
    return [round(v / length, 4) for v in vector]
