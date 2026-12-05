from cafe.app import build_cafe
from cafe.messages import PlaceOrder
from cafe.store import from_record


def test_every_event_in_one_order_shares_a_correlation_id():
    cafe = build_cafe()
    cafe["bus"].send(PlaceOrder(("latte",), "Ali"))
    placed, ready = cafe["bus"].store.records
    assert placed["correlation_id"] == ready["correlation_id"] == placed["id"]
    assert (placed["causation_id"], ready["causation_id"]) == (None, placed["id"])


def test_a_failed_delivery_becomes_a_dead_letter_and_can_be_retried():
    cafe = build_cafe()
    cafe["kitchen"].down = True
    cafe["bus"].send(PlaceOrder(("latte",), None))
    [letter] = cafe["bus"].dead_letters.letters
    assert (letter["event_id"], letter["handler"], letter["error"]) == ("evt-0001", "kitchen", "kitchen is down")

    cafe["kitchen"].down = False
    cafe["bus"].retry("kitchen", from_record(cafe["bus"].store.records[0]))
    assert cafe["kitchen"].made == [1]
    assert cafe["bus"].store.records[-1]["causation_id"] == "evt-0001"
