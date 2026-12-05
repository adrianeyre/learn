from cafe.documents import load_documents


def test_every_document_has_front_matter(cafe):
    docs = load_documents()
    assert [d.name for d in docs] == ["allergens.md", "faq.md", "menu.md", "suppliers.md"]
    assert {d.audience for d in docs} == {"public", "staff"}
