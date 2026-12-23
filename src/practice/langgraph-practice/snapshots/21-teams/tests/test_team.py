from cafe import shop
from cafe.desk_agents import build_bookings
from cafe.team import build

PARTY = "Book a table for 4 at 19:00 and order 4 teas for Priya"


def test_the_bookings_desk_works_on_its_own():
    done = build_bookings().invoke({"job": "Book a table for 4 at 19:00 for Priya"})
    assert done["report"] == "Table T4 is booked for 4 at 19:00 for Priya."


def test_the_supervisor_uses_both_desks():
    steps = [node for update in build().stream({"conversation": [PARTY]}, stream_mode="updates") for node in update]
    assert steps == ["supervisor", "bookings", "report_back", "supervisor", "orders", "report_back", "supervisor"]
    assert shop.current.till == ["booked T4 at 19:00 for Priya", "order O-1101 for Priya: 4 × tea, £8.80"]


def test_the_supervisor_never_sees_a_desk_s_private_messages():
    team = build().invoke({"conversation": [PARTY]})
    assert "messages" not in team
    assert [m.type for m in team["conversation"]] == ["human", "ai", "tool", "ai", "tool", "ai"]
