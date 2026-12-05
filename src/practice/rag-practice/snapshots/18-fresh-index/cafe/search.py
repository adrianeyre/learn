"""Find the chunks that answer a question: vector search, keyword search, or both (Lessons 3 and 7)."""

from cafe import index
from cafe.bm25 import bm25
from cafe.chunking import Chunk
from cafe.vectors import top_k
from practice_model import embed, model_name, rerank

TOP_K = 3  # chunks to put in the prompt
CANDIDATES = 10  # chunks the re-ranker looks at
SEARCH = "hybrid"
RERANK = True
RRF_K = 60  # reciprocal rank fusion's constant: bigger flattens the difference between ranks


def rrf(*rankings: list[str]) -> list[tuple[str, float]]:
    """Reciprocal rank fusion: each list gives every id 1 / (60 + its rank); add them up, best first."""
    scores: dict[str, float] = {}
    for ranking in rankings:
        for rank, cid in enumerate(ranking, 1):
            scores[cid] = scores.get(cid, 0.0) + 1 / (RRF_K + rank)
    return sorted(((cid, round(s, 4)) for cid, s in scores.items()), key=lambda pair: (-pair[1], pair[0]))


def rank(question: str, chunks: list[Chunk], vectors: dict[str, list[float]], mode: str = SEARCH,
         reranked: bool = RERANK) -> list[tuple[Chunk, float]]:
    """Every chunk worth considering, best first, with its score."""
    by_id = {c.id: c for c in chunks}
    if mode == "vector":
        ranked = top_k(embed(question), {c.id: vectors[c.id] for c in chunks}, len(chunks))
    elif mode == "keyword":
        ranked = bm25(question, {c.id: c.text for c in chunks})
    else:
        by_meaning = [cid for cid, _ in top_k(embed(question), {c.id: vectors[c.id] for c in chunks}, CANDIDATES)]
        by_words = [cid for cid, _ in bm25(question, {c.id: c.text for c in chunks})[:CANDIDATES]]
        ranked = rrf(by_meaning, by_words)
    if reranked:
        candidates = [cid for cid, _ in ranked[:CANDIDATES]]
        scores = rerank(question, [by_id[cid].text for cid in candidates])
        ranked = sorted(zip(candidates, scores), key=lambda pair: (-pair[1], pair[0]))
    return [(by_id[cid], score) for cid, score in ranked]


def search(question: str, k: int = TOP_K, mode: str = SEARCH, reranked: bool = RERANK,
           audience: str = "customer") -> list[tuple[Chunk, float]]:
    """The k best chunks in the index for the question, that this audience may see."""
    chunks, vectors, _, model = index.load()
    if model != model_name():
        raise index.IndexProblem(
            f"index.json was embedded with {model}, but questions are embedded with {model_name()}: run python -m "
            "cafe ingest --rebuild"
        )
    visible = [c for c in chunks if audience == "staff" or c.audience == "public"]
    return rank(question, visible, vectors, mode, reranked)[:k]
