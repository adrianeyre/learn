"""Find the chunks that answer a question, by meaning: vector search (Lesson 3)."""

from cafe import index
from cafe.chunking import Chunk
from cafe.vectors import top_k
from practice_model import embed

TOP_K = 3  # chunks to put in the prompt


def search(question: str, k: int = TOP_K) -> list[tuple[Chunk, float]]:
    """The k chunks in the index nearest the question, with their cosine similarity."""
    chunks, vectors, _ = index.load()
    by_id = {c.id: c for c in chunks}
    return [(by_id[cid], score) for cid, score in top_k(embed(question), vectors, k)]
