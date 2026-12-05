"""The Practice Model's tiny tokeniser.

Real models split text into tokens with a vocabulary learned from data (byte-pair encoding, or BPE). This one
uses three fixed rules instead, so it needs no download and gives the same answer everywhere:

1. A word, number or punctuation mark is a token, and a space in front of it joins it: " latte".
2. A word longer than 6 letters is split into pieces of 4 letters: " flapjack" -> " flap", "jack".
3. A number is split into pieces of up to 3 digits: "2026" -> "202", "6".

That gives about one token for every four characters of everyday English, close to real tokenisers.
"""

from __future__ import annotations

import re

_PIECES = re.compile(r" ?[A-Za-z]+| ?\d+| ?[^\sA-Za-z\d]|\s+")


def tokenise(text: str) -> list[str]:
    """Split text into tokens. Joining the tokens gives back the text exactly."""
    tokens: list[str] = []
    for piece in _PIECES.findall(text):
        body = piece.lstrip(" ")
        space = piece[: len(piece) - len(body)]
        if body.isalpha() and len(body) > 6:
            chunks = [body[i : i + 4] for i in range(0, len(body), 4)]
        elif body.isdigit() and len(body) > 3:
            chunks = [body[i : i + 3] for i in range(0, len(body), 3)]
        else:
            chunks = [body]
        chunks[0] = space + chunks[0]
        tokens.extend(chunks)
    return tokens


def count_tokens(text: str) -> int:
    """How many tokens the text is."""
    return len(tokenise(text))
