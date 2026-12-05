from cafe.app import build_cafe
from cafe.messages import GiveGoodwillPoints, OrderPlaced, PlaceOrder
from cafe.store import EventStore


def test_events_are_kept_in_order_with_ids(tmp_path):
    store = EventStore(tmp_path / "events.jsonl")
    first = store.append(OrderPlaced(1, "Ali", ("tea",), 200))
    second = store.append(OrderPlaced(2, None, ("latte",), 320))
    assert (first, second) == ("evt-0001", "evt-0002")
    assert [e.order_id for e in store.events(OrderPlaced)] == [1, 2]


def test_a_new_cafe_carries_on_from_the_events_in_the_file(tmp_path):
    path = tmp_path / "events.jsonl"
    build_cafe(path)["bus"].send(PlaceOrder(("latte",), "Ali"))
    again = build_cafe(path)
    assert again["bus"].send(PlaceOrder(("tea",), "Ali")).order_id == 2
    assert again["loyalty"].points("Ali") == 10


def test_a_correction_is_a_new_event(tmp_path):
    cafe = build_cafe(tmp_path / "events.jsonl")
    cafe["bus"].send(PlaceOrder(("latte",), "Ali"))
    cafe["bus"].send(GiveGoodwillPoints("Ali", 10, "Latte was cold"))
    assert cafe["loyalty"].points("Ali") == 16
    assert [r["type"] for r in cafe["bus"].store.records] == ["OrderPlaced", "OrderReady", "GoodwillPointsGiven"]
