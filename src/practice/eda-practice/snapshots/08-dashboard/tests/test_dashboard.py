from cafe import dashboard
from cafe.app import build_cafe
from cafe.messages import PlaceOrder


def test_the_projector_builds_the_dashboard_from_events(tmp_path):
    cafe, board = build_cafe(), tmp_path / "dashboard.json"
    cafe["bus"].send(PlaceOrder(("latte", "scone"), "Ali"))
    cafe["bus"].send(PlaceOrder(("latte",), None))
    assert dashboard.project(cafe["bus"].store, board) == 4
    assert dashboard.load(board) == {
        "position": "evt-0004",
        "orders": 2,
        "takings": 920,
        "sold": {"latte": 2, "scone": 1},
    }


def test_the_dashboard_is_out_of_date_until_the_projector_runs_again(tmp_path):
    cafe, board = build_cafe(), tmp_path / "dashboard.json"
    cafe["bus"].send(PlaceOrder(("tea",), None))
    dashboard.project(cafe["bus"].store, board)
    cafe["bus"].send(PlaceOrder(("tea",), None))
    assert dashboard.load(board)["orders"] == 1
    assert dashboard.project(cafe["bus"].store, board) == 2
    assert dashboard.load(board)["orders"] == 2


def test_running_the_projector_twice_changes_nothing(tmp_path):
    cafe, board = build_cafe(), tmp_path / "dashboard.json"
    cafe["bus"].send(PlaceOrder(("tea",), None))
    dashboard.project(cafe["bus"].store, board)
    assert dashboard.project(cafe["bus"].store, board) == 0
    assert dashboard.load(board)["orders"] == 1
