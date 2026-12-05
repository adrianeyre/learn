from cafe.evals import evaluate_answers, evaluate_retrieval, precision_at_k, recall_at_k, reciprocal_rank
from cafe.ingest import ingest


def test_metrics():
    found = [False, True, False, True]
    assert recall_at_k(found, total=2, k=3) == 0.5
    assert precision_at_k(found, k=2) == 0.5
    assert reciprocal_rank(found) == 0.5
    assert reciprocal_rank([False, False]) == 0


def test_retrieval_is_good_enough(cafe):
    """A quality gate: if a change makes retrieval worse than this, the tests fail."""
    _, summary = evaluate_retrieval(k=3)
    assert summary["recall@3"] >= 0.9
    assert summary["MRR"] >= 0.8


def test_every_answer_in_the_regression_set_passes(cafe):
    ingest()
    failed = [(r.question, r.failures) for r in evaluate_answers() if r.failures]
    assert failed == []
