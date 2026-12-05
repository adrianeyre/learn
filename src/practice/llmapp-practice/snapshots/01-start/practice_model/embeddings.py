"""Fixed embeddings: a list of numbers for a piece of text, so similar texts get similar lists.

Real embedding models learn their numbers from data. These come from the words themselves: each word is hashed
to one of 32 positions, so texts that share words point in similar directions. It's crude, but it's the same on
every computer, needs no download, and is enough to show how vector search works.
"""

from __future__ import annotations

import hashlib
import math
import re

DIMENSIONS = 32
_STOP_WORDS = {"a", "an", "and", "are", "do", "does", "for", "i", "in", "is", "it", "of", "on", "the", "to", "you"}


def embed(text: str) -> list[float]:
    """A unit-length vector of DIMENSIONS numbers for the text."""
    vector = [0.0] * DIMENSIONS
    for word in re.findall(r"[a-z]+", text.lower()):
        if word in _STOP_WORDS:
            continue
        digest = hashlib.sha256(word.encode()).digest()
        vector[digest[0] % DIMENSIONS] += 1.0 if digest[1] % 2 else -1.0
    length = math.sqrt(sum(x * x for x in vector)) or 1.0
    return [round(x / length, 4) for x in vector]


def cosine_similarity(a: list[float], b: list[float]) -> float:
    """How alike two vectors are, from -1 (opposite) to 1 (the same direction)."""
    dot = sum(x * y for x, y in zip(a, b))
    size = math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))
    return dot / size if size else 0.0
