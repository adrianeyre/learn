from cafe import party

WANTED = {"people": 8, "items": ["tea", "lemon cake", "scone", "tomato soup"]}


def test_every_item_is_checked_and_the_report_is_sorted():
    assert party.build().invoke(WANTED)["report"].splitlines() == [
        "lemon cake: only 3 left",
        "scone: only 0 left",
        "table: T6",
        "tea: fine",
        "tomato soup: only 4 left",
    ]


def test_max_concurrency_limits_how_many_run_at_once(monkeypatch):
    monkeypatch.setattr(party, "running", party.Counter())
    party.build().invoke(WANTED, {"max_concurrency": 2})
    assert party.running.most <= 2
