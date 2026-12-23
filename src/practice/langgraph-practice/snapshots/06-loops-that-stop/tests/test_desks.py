import pytest

from cafe.desks import build, choose_desk


@pytest.mark.parametrize(
    ("text", "desk"),
    [("What cakes do you have?", "menu"), ("A table for 2, please", "bookings"), ("I'd like to order a tea", "orders")],
)
def test_each_request_goes_to_its_desk(text, desk):
    assert choose_desk({"text": text}) == desk


def test_the_orders_desk_checks_the_stock():
    assert build().invoke({"text": "Can I order a scone?"})["answer"] == "Sorry, we've sold out of scones."
    assert build().invoke({"text": "Can I order a tea?"})["answer"] == "One tea, coming up."


def test_the_diagram_shows_every_route():
    diagram = build().get_graph().draw_mermaid()
    for route in ("__start__ -.-> menu", "__start__ -.-> orders", "orders -.-> take_order", "orders -.-> sold_out"):
        assert route in diagram
