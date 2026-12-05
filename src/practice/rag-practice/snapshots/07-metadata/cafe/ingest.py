"""Ingest: load the documents, chunk them, embed the chunks and store them in the index (Lesson 4).

Each run adds every chunk to the index, or replaces the chunk with the same id, so nothing already there is lost.
"""

from pathlib import Path

from cafe import index
from cafe.chunking import OVERLAP, SIZE, STRATEGY, chunk
from cafe.documents import DOCS, load_documents
from practice_model import embed, model_name


def ingest(folder: Path = DOCS, path: Path = index.INDEX) -> list[str]:
    """Add the documents to the index, and say what happened at each step."""
    model = model_name()
    old_chunks, vectors, _ = index.load(path) if path.exists() else ([], {}, model)
    documents = load_documents(folder)
    report = [f"Load    {len(documents)} documents from {folder}/"]
    new = [c for doc in documents for c in chunk(doc)]
    report.append(f"Chunk   {len(new)} chunks, by {STRATEGY} (up to {SIZE} tokens, {OVERLAP} overlap)")
    vectors.update({c.id: embed(c.text, model) for c in new})
    report.append(f"Embed   {len(new)} chunks with {model}")
    by_id = {c.id: c for c in old_chunks} | {c.id: c for c in new}
    index.save(sorted(by_id.values(), key=lambda c: (c.source, c.id)), vectors, model, path)
    report.append(f"Store   {len(by_id)} chunks in {path}")
    return report
