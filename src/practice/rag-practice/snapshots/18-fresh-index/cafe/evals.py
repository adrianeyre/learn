"""Evals: measure retrieval (Lesson 8) and answers (Lesson 9) against labelled questions in evals/."""

import json
from dataclasses import dataclass
from pathlib import Path

from cafe.assistant import ask
from cafe.chunking import OVERLAP, SIZE, STRATEGY, Chunk, chunk
from cafe.documents import load_documents
from cafe.search import RERANK, SEARCH, rank
from practice_model import REFUSAL, chat, embed

RETRIEVAL = Path("evals/retrieval.jsonl")
ANSWERS = Path("evals/answers.jsonl")


def read(path: Path) -> list[dict]:
    return [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]


# ---- Retrieval: recall@k, precision@k and mean reciprocal rank -------------------------------------------------


def relevant(chunk: Chunk, evidence: list[str]) -> bool:
    """A chunk answers a labelled question if it holds every piece of its evidence."""
    return all(e.lower() in chunk.text.lower() for e in evidence)


def recall_at_k(found: list[bool], total: int, k: int) -> float:
    """Of all the relevant chunks, the share in the top k."""
    return sum(found[:k]) / total if total else 0.0


def precision_at_k(found: list[bool], k: int) -> float:
    """Of the top k chunks, the share that are relevant."""
    return sum(found[:k]) / k


def reciprocal_rank(found: list[bool]) -> float:
    """1 / the rank of the first relevant chunk: 1 if it's first, 0.5 if second, 0 if it's not found at all."""
    return next((1 / rank for rank, hit in enumerate(found, 1) if hit), 0.0)


@dataclass
class RetrievalResult:
    question: str
    first: int | None  # the rank of the first relevant chunk
    recall: float
    precision: float


def evaluate_retrieval(k: int = 3, strategy: str = STRATEGY, size: int = SIZE, mode: str = SEARCH,
                       reranked: bool = RERANK) -> tuple[list[RetrievalResult], dict[str, float]]:
    """Chunk and embed the public documents (in memory, not the index), then search for every labelled question."""
    chunks = [c for doc in load_documents() if doc.audience == "public" for c in chunk(doc, strategy, size, OVERLAP)]
    vectors = {c.id: embed(c.text) for c in chunks}
    results = []
    for case in read(RETRIEVAL):
        ranked = [c for c, _ in rank(case["question"], chunks, vectors, mode, reranked)]
        found = [relevant(c, case["evidence"]) for c in ranked]
        total = sum(relevant(c, case["evidence"]) for c in chunks)
        first = next((n for n, hit in enumerate(found, 1) if hit), None)
        results.append(RetrievalResult(case["question"], first, recall_at_k(found, total, k), precision_at_k(found, k)))
    n = len(results)
    summary = {
        f"recall@{k}": sum(r.recall for r in results) / n,
        f"precision@{k}": sum(r.precision for r in results) / n,
        "MRR": sum(1 / r.first if r.first else 0.0 for r in results) / n,
    }
    return results, summary


# ---- Answers: rules, an LLM-as-judge, and a regression set ----------------------------------------------------

JUDGE = (
    "You check answers from the Ask the Café assistant against the context they were given.\n"
    "faithful: every fact in the answer is in the context. relevant: the answer is about what was asked.\n"
    'Reply with JSON only: {"faithful": true or false, "relevant": true or false, "reason": "..."}'
)


def judge(question: str, chunks: list[Chunk], answer: str) -> dict:
    """Ask the model to grade an answer. It's a model too, so it can be wrong: see Lesson 9."""
    context = "\n".join(f'<chunk id="{c.id}">\n{c.text}\n</chunk>' for c in chunks)
    user = f"<context>\n{context}\n</context>\n\nQuestion: {question}\n\nAnswer: {answer}"
    response = chat([{"role": "system", "content": JUDGE}, {"role": "user", "content": user}])
    return json.loads(response["choices"][0]["message"]["content"])


@dataclass
class AnswerResult:
    question: str
    answer: str
    failures: list[str]


def check_answer(case: dict, answer: str, verdict: dict) -> list[str]:
    """What's wrong with one answer, by the case's own rules and the judge's verdict."""
    failures = []
    if case.get("refuse"):
        if answer != REFUSAL:
            failures.append("should have said it doesn't know")
        return failures
    low = answer.lower()
    failures += [f"doesn't say {w!r}" for w in case.get("must_include", []) if w.lower() not in low]
    failures += [f"says {w!r}" for w in case.get("must_not_include", []) if w.lower() in low]
    if not verdict["faithful"]:
        failures.append(f"judge: not faithful ({verdict['reason']})")
    if not verdict["relevant"]:
        failures.append(f"judge: not relevant ({verdict['reason']})")
    return failures


def evaluate_answers(path: Path = ANSWERS) -> list[AnswerResult]:
    results = []
    for case in read(path):
        answer = ask(case["question"])
        verdict = judge(case["question"], answer.chunks, answer.text)
        results.append(AnswerResult(case["question"], answer.text, check_answer(case, answer.text, verdict)))
    return results

