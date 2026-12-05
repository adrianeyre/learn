"""A vector index written by hand: a list of chunks with their embeddings, searched by cosine similarity (Lesson 3).

A vector database does the same job for millions of vectors, with clever shortcuts so it doesn't have to compare the
question with every one. The café has a few dozen chunks, so comparing with every one is quick, and you can read it.
"""

import math


def cosine(a: list[float], b: list[float]) -> float:
    """How closely two vectors point the same way: 1 is the same direction, 0 is unrelated."""
    dot = sum(x * y for x, y in zip(a, b))
    lengths = math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))
    return dot / lengths if lengths else 0.0


def top_k(question_vector: list[float], vectors: dict[str, list[float]], k: int = 3) -> list[tuple[str, float]]:
    """The k ids whose vectors are nearest the question's, nearest first (ties in id order)."""
    scored = [(cid, round(cosine(question_vector, vector), 3)) for cid, vector in vectors.items()]
    return sorted(scored, key=lambda pair: (-pair[1], pair[0]))[:k]
