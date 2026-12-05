"""Ingest: load the documents, chunk them, embed the chunks and store them in the index (Lessons 4 and 10).

Only documents whose content hash has changed are chunked and embedded again; chunks of changed or deleted documents
are removed, so the index never answers from a menu that's gone.
"""

from pathlib import Path

from cafe import index
from cafe.chunking import OVERLAP, SIZE, STRATEGY, chunk
from cafe.documents import DOCS, load_documents
from practice_model import embed, model_name


def ingest(folder: Path = DOCS, path: Path = index.INDEX, rebuild: bool = False) -> list[str]:
    """Bring the index up to date with the documents, and say what happened at each step."""
    model = model_name()
    old_chunks, old_vectors, old_hashes, old_model = ([], {}, {}, model)
    if path.exists() and not rebuild:
        old_chunks, old_vectors, old_hashes, old_model = index.load(path)
    if old_model != model:
        raise index.IndexProblem(
            f"index.json was embedded with {old_model}, but the embedding model is now {model}. Vectors from "
            "different models can't be compared: run python -m cafe ingest --rebuild to embed every chunk again"
        )
    documents = load_documents(folder)
    hashes = {doc.name: doc.content_hash for doc in documents}
    changed = [doc for doc in documents if old_hashes.get(doc.name) != doc.content_hash]
    gone = sorted(set(old_hashes) - set(hashes))
    report = [f"Load    {len(documents)} documents from {folder}/"]
    for doc in documents:
        state = "new" if doc.name not in old_hashes else "changed" if doc in changed else "unchanged"
        report.append(f"          {doc.name:<15}{state}")
    report += [f"          {name:<15}deleted" for name in gone]

    stale = {doc.name for doc in changed} | set(gone)
    kept = [c for c in old_chunks if c.source not in stale]
    new = [c for doc in changed for c in chunk(doc)]
    report.append(
        f"Chunk   {len(new)} chunks from {len(changed)} new or changed documents, "
        f"by {STRATEGY} (up to {SIZE} tokens, {OVERLAP} overlap)"
    )
    vectors = {c.id: old_vectors[c.id] for c in kept}
    vectors.update({c.id: embed(c.text, model) for c in new})
    report.append(f"Embed   {len(new)} chunks with {model}; kept {len(kept)} unchanged")
    removed = len(old_chunks) - len(kept)
    if removed:
        report.append(f"Remove  {removed} old chunks of changed or deleted documents")
    chunks = sorted(kept + new, key=lambda c: (c.source, c.id))
    index.save(chunks, vectors, hashes, model, path)
    report.append(f"Store   {len(chunks)} chunks in {path}")
    return report
