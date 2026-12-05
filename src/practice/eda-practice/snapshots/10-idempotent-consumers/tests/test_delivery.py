"""A real broker may deliver an event twice, or out of order. The café must cope with both."""

from cafe.app import build_cafe
from cafe.messages import PlaceOrder


def test_an_event_delivered_twice_is_only_handled_once():
    cafe = build_cafe(deliver="twice")
    cafe["bus"].send(PlaceOrder(("latte",), "Ali"))
    assert cafe["kitchen"].made == [1]
    assert cafe["stock"].left["milk"] == 9
    assert [r["type"] for r in cafe["bus"].store.records] == ["OrderPlaced", "OrderReady"]


def test_a_late_event_never_moves_the_screen_backwards():
    cafe = build_cafe(deliver="newest-first")
    cafe["bus"].send(PlaceOrder(("tea",), None))
    assert cafe["screen"].showing == {1: "ready"}
