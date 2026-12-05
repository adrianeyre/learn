from cafe.chunking import chunk_by_headings, chunk_fixed, chunk_overlapping
from cafe.documents import load_documents
from practice_model import count_tokens


def allergens():
    return next(d for d in load_documents() if d.name == "allergens.md")


def test_fixed_chunks_are_never_bigger_than_the_size(cafe):
    assert all(count_tokens(c.text) <= 40 for c in chunk_fixed(allergens(), 40))


def test_overlapping_chunks_repeat_the_end_of_the_last_one(cafe):
    first, second = chunk_overlapping(allergens(), 40, 10)[:2]
    assert second.text[:20] in first.text


def test_heading_chunks_keep_each_item_whole(cafe):
    chunks = {c.id: c for c in chunk_by_headings(allergens(), 80, 15)}
    assert "hazelnuts" in chunks["allergens#chocolate-brownie"].text
    assert chunks["allergens#chocolate-brownie"].text.startswith("Chocolate brownie")
