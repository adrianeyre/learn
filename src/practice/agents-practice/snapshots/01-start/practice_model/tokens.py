"""The Practice Model's tiny tokeniser.

Real models split text into tokens with a vocabulary learned from data. This one uses a simple rule that gives
similar counts for English: every word, number and punctuation mark is a token, and long words are split into
pieces of up to six letters, as real tokenisers split rare words into sub-words.
"""

import json
import re

_PIECES = re.compile(r"[A-Za-z]+|\d+|[^\w\s]")
PIECE = 6  # letters in a sub-word piece

# Every message costs a few tokens on top of its text, for its role and the markers around it.
PER_MESSAGE = 4


def tokenise(text: str) -> list[str]:
    """Splits text into the Practice Model's tokens."""
    tokens: list[str] = []
    for piece in _PIECES.findall(text):
        if piece.isalpha() and len(piece) > PIECE:
            tokens.extend(piece[i : i + PIECE] for i in range(0, len(piece), PIECE))
        else:
            tokens.append(piece)
    return tokens


def count(text: str) -> int:
    """How many tokens a piece of text is."""
    return len(tokenise(text))


def count_messages(messages: list[dict], tools: list[dict] | None = None) -> int:
    """How many tokens a whole request is: every message, plus the tool definitions sent with it."""
    total = 0
    for message in messages:
        total += PER_MESSAGE + count(message.get("content") or "")
        for tool_call in message.get("tool_calls") or []:
            total += count(tool_call["function"]["name"]) + count(tool_call["function"]["arguments"])
    if tools:
        total += count(json.dumps(tools))
    return total
