"""The index: every chunk with its embedding and metadata, saved in index.json (Lessons 3, 4 and 10)."""

import json
from dataclasses import asdict
from pathlib import Path

from cafe.chunking import Chunk

INDEX = Path("index.json")


class IndexProblem(Exception):
    """The index is missing, or can't be used as it is."""


def save(chunks: list[Chunk], vectors: dict[str, list[float]], hashes: dict[str, str], model: str,
         path: Path = INDEX) -> None:
    data = {
        "embedding_model": model,
        "documents": hashes,
        "chunks": [{**asdict(c), "vector": vectors[c.id]} for c in chunks],
    }
    path.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


def load(path: Path = INDEX) -> tuple[list[Chunk], dict[str, list[float]], dict[str, str], str]:
    if not path.exists():
        raise IndexProblem("there's no index yet: run python -m cafe ingest first")
    data = json.loads(path.read_text(encoding="utf-8"))
    if "documents" not in data:
        raise IndexProblem("index.json was made before content hashes: run python -m cafe ingest --rebuild")
    chunks = [Chunk(**{k: v for k, v in c.items() if k != "vector"}) for c in data["chunks"]]
    vectors = {c["id"]: c["vector"] for c in data["chunks"]}
    return chunks, vectors, data["documents"], data["embedding_model"]
