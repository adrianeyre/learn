"""Find the chunks that answer a question: by meaning (vector search) or by words (keyword search) (Lessons 3 and 7)."""

from cafe import index
from cafe.bm25 import bm25
from cafe.chunking import Chunk
from cafe.vectors import top_k
from practice_model import embed

TOP_K = 3  # chunks to put in the prompt
SEARCH = "vector"


def rank(question: str, chunks: list[Chunk], vectors: dict[str, list[float]], mode: str = SEARCH
         ) -> list[tuple[Chunk, float]]:
    """Every chunk worth considering, best first, with its score."""
    by_id = {c.id: c for c in chunks}
    if mode == "keyword":
        ranked = bm25(question, {c.id: c.text for c in chunks})
    else:
        ranked = top_k(embed(question), {c.id: vectors[c.id] for c in chunks}, len(chunks))
    return [(by_id[cid], score) for cid, score in ranked]


def search(question: str, k: int = TOP_K, mode: str = SEARCH) -> list[tuple[Chunk, float]]:
    """The k best chunks in the index for the question."""
    chunks, vectors, _ = index.load()
    return rank(question, chunks, vectors, mode)[:k]
