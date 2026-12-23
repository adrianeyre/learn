from cafe.party import build


def test_both_checks_reach_the_report():
    report = build().invoke({"people": 8, "items": ["tea", "lemon cake"]})["report"]
    assert report == "items: not enough lemon cake\ntable: T6"
