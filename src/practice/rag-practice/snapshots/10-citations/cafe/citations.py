"""Check the answer's citations in code, and show its sources to the customer (Lesson 6)."""

import re

from cafe.chunking import Chunk
from practice_model import REFUSAL, words

CITATION = re.compile(r"\[([^\]\s]+)\]")
SUPPORT = 0.5  # the share of a sentence's words that its cited chunks must contain


def _sentences(answer: str) -> list[str]:
    return [s for s in re.split(r"(?<=[.!?])\s+(?!\[)", answer.strip()) if s]


def check(answer: str, chunks: list[Chunk]) -> list[str]:
    """Problems with the answer's citations: none means every citation is a chunk in the prompt that supports it."""
    if answer == REFUSAL:
        return []
    by_id = {c.id: c for c in chunks}
    problems = []
    if not CITATION.search(answer):
        problems.append("the answer doesn't cite any chunk")
    for sentence in _sentences(answer):
        cited = CITATION.findall(sentence)
        missing = [cid for cid in cited if cid not in by_id]
        problems += [f"[{cid}] isn't one of the chunks in the prompt" for cid in missing]
        if not cited or missing:
            continue
        said = set(words(CITATION.sub("", sentence)))
        found = set(words(" ".join(by_id[cid].text for cid in cited)))
        if said and len(said & found) / len(said) < SUPPORT:
            problems.append(f"{' '.join(f'[{cid}]' for cid in cited)} doesn't support: {CITATION.sub('', sentence).strip()}")
    return problems


def sources(answer: str, chunks: list[Chunk]) -> list[str]:
    """Where each cited chunk came from, for the customer to check."""
    by_id = {c.id: c for c in chunks}
    cited = dict.fromkeys(cid for cid in CITATION.findall(answer) if cid in by_id)
    return [f"{by_id[cid].source} › {by_id[cid].heading} (updated {by_id[cid].updated})" for cid in cited]
