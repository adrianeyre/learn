import pytest

from cafe.desks import build, choose_desk


@pytest.mark.parametrize(
    ("text", "desk"),
    [("What cakes do you have?", "menu"), ("A table for 2, please", "bookings"), ("I'd like to order a tea", "orders")],
)
def test_each_request_goes_to_its_desk(text, desk):
    assert choose_desk({"text": text}) == desk


def test_the_diagram_shows_every_desk():
    diagram = build().get_graph().draw_mermaid()
    for desk in ("menu", "bookings", "orders"):
        assert f"__start__ -.-> {desk}" in diagram
