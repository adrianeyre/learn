import shutil

import pytest

from cafe import index
from cafe.ingest import ingest


def test_only_changed_documents_are_embedded_again(cafe):
    ingest()
    report = ingest()
    assert "Embed   0 chunks with practice-embed-1; kept 28 unchanged" in report


def test_chunks_of_a_deleted_section_are_removed(cafe):
    ingest()
    shutil.copy("docs/menu.md", "menu.md")
    text = open("docs/menu.md").read()
    open("docs/menu.md", "w").write(text[: text.index("## Seasonal specials")])
    ingest()
    ids = [c.id for c in index.load()[0]]
    assert "menu#seasonal-specials" not in ids


def test_a_new_embedding_model_needs_a_rebuild(cafe, monkeypatch):
    ingest()
    monkeypatch.setenv("LEARN_EMBED_MODEL", "practice-embed-2")
    with pytest.raises(index.IndexProblem):
        ingest()
    assert ingest(rebuild=True)[-1] == "Store   28 chunks in index.json"
