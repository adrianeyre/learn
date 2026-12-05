from cafe.bm25 import bm25
from cafe.ingest import ingest
from cafe.search import rrf, search
from cafe.vectors import cosine, top_k


def test_cosine():
    assert cosine([1, 0], [1, 0]) == 1
    assert cosine([1, 0], [0, 1]) == 0


def test_top_k_is_nearest_first():
    vectors = {"a": [1, 0], "b": [0.6, 0.8], "c": [0, 1]}
    assert [cid for cid, _ in top_k([1, 0], vectors, 2)] == ["a", "b"]


def test_bm25_finds_rare_words():
    texts = {"toastie": "The sourdough contains lupin.", "scone": "The scone contains milk and egg."}
    assert bm25("Does anything contain lupin?", texts)[0][0] == "toastie"


def test_rrf_rewards_being_high_in_both_lists():
    assert rrf(["a", "b", "c"], ["b", "a", "d"])[0][0] in {"a", "b"}
    assert rrf(["a", "b"], ["b", "c"])[0][0] == "b"


def test_search_finds_the_brownie(cafe):
    ingest()
    found = search("Is the chocolate brownie safe for someone with a nut allergy?")
    assert found[0][0].id == "allergens#chocolate-brownie"
