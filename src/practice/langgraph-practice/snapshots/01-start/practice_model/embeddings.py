"""The Practice Model's embeddings: text turned into a list of numbers, so similar meanings sit close together.

A real embedding model reads the whole text and returns hundreds or thousands of numbers that no one can name. These
are small enough to read: every café word in embeddings.json has 8 numbers, one for each named **dimension** (drink,
coffee, milk, sweet, baked, nuts, fruit and savoury). A text's embedding is the average of its known words' numbers;
words it doesn't know (such as "a", "the", "with" or "without") are skipped, which is one of its limits.

**Cosine similarity** compares two embeddings by the angle between them: 1 means they point the same way (very
similar), 0 means they have nothing in common.
"""

from __future__ import annotations

import json
import math
import re
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

EMBEDDINGS_FILE = Path(__file__).with_name("embeddings.json")


@lru_cache(maxsize=1)
def _table() -> tuple[tuple[str, ...], dict[str, tuple[float, ...]]]:
    data = json.loads(EMBEDDINGS_FILE.read_text(encoding="utf-8"))
    return tuple(data["dimensions"]), {word: tuple(v) for word, v in data["words"].items()}


def dimensions() -> tuple[str, ...]:
    """The names of the 8 dimensions."""
    return _table()[0]


@dataclass(frozen=True)
class Embedding:
    """A text's embedding: its numbers, and which of its words were used or skipped."""

    text: str
    vector: tuple[float, ...]
    used: tuple[str, ...]
    skipped: tuple[str, ...]


def _lookup(word: str, words: dict[str, tuple[float, ...]]) -> tuple[float, ...] | None:
    if word in words:
        return words[word]
    for ending in ("es", "s"):
        if word.endswith(ending) and word[: -len(ending)] in words:
            return words[word[: -len(ending)]]
    return None


def embed(text: str) -> Embedding:
    """The average of the known words' numbers, rounded to 2 decimal places."""
    _, words = _table()
    used: list[str] = []
    skipped: list[str] = []
    vectors: list[tuple[float, ...]] = []
    for word in re.findall(r"[a-z]+", text.lower()):
        vector = _lookup(word, words)
        if vector is None:
            skipped.append(word)
        else:
            used.append(word)
            vectors.append(vector)
    size = len(dimensions())
    if not vectors:
        return Embedding(text, (0.0,) * size, (), tuple(skipped))
    average = tuple(round(sum(v[i] for v in vectors) / len(vectors), 2) + 0.0 for i in range(size))
    return Embedding(text, average, tuple(used), tuple(skipped))


def cosine_similarity(a: tuple[float, ...], b: tuple[float, ...]) -> float:
    """How alike two embeddings are, from -1 to 1 (0 if either is all zeros)."""
    dot = sum(x * y for x, y in zip(a, b, strict=True))
    size_a = math.sqrt(sum(x * x for x in a))
    size_b = math.sqrt(sum(y * y for y in b))
    if size_a == 0 or size_b == 0:
        return 0.0
    return dot / (size_a * size_b)
