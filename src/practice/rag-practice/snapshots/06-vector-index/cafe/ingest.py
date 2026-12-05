"""Ingest: chunk the documents, embed the chunks and store them in the index (Lesson 3).

Each run adds every chunk to the index, or replaces the chunk with the same id, so nothing already there is lost.
"""

from pathlib import Path

from cafe import index
from cafe.chunking import chunk
from cafe.documents import DOCS, load_documents
from practice_model import embed, model_name


def ingest(folder: Path = DOCS, path: Path = index.INDEX) -> str:
    model = model_name()
    chunks, vectors, _ = index.load(path) if path.exists() else ([], {}, model)
    by_id = {c.id: c for c in chunks}
    for doc in load_documents(folder):
        for c in chunk(doc):
            by_id[c.id] = c
            vectors[c.id] = embed(c.text, model)
    index.save(sorted(by_id.values(), key=lambda c: (c.source, c.id)), vectors, model, path)
    return f"Embedded {len(by_id)} chunks with {model} and stored them in {path}"
