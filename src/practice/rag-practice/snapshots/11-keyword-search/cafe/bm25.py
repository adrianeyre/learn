"""Keyword search with BM25, written by hand (Lesson 7).

BM25 scores a chunk higher when it has more of the question's words, especially rare ones, and doesn't let long
chunks win just for being long. It's the ranking most search engines started with, and it still finds exact names,
codes and rare words that embeddings blur.
"""

import math

from practice_model import words

K1 = 1.2  # how quickly repeating a word stops helping
B = 0.75  # how much a long chunk is marked down


def bm25(question: str, texts: dict[str, str]) -> list[tuple[str, float]]:
    """Every id with a BM25 score above 0, best first (ties in id order)."""
    docs = {cid: words(text) for cid, text in texts.items()}
    average = sum(map(len, docs.values())) / max(len(docs), 1)
    scores = {}
    for term in set(words(question)):
        having = sum(1 for w in docs.values() if term in w)
        if not having:
            continue
        idf = math.log(1 + (len(docs) - having + 0.5) / (having + 0.5))
        for cid, w in docs.items():
            tf = w.count(term)
            if tf:
                scores[cid] = scores.get(cid, 0.0) + idf * tf * (K1 + 1) / (tf + K1 * (1 - B + B * len(w) / average))
    return sorted(((cid, round(s, 3)) for cid, s in scores.items()), key=lambda pair: (-pair[1], pair[0]))
