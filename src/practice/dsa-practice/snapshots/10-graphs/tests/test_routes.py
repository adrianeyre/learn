from cafe.routes import (
    DELIVERY_MAP,
    can_reach,
    fastest_route,
    fastest_route_without_heap,
    fewest_stops,
    neighbours,
)
from cafe.samples import grid_map


def test_every_street_goes_both_ways():
    assert ("Park", 3) in DELIVERY_MAP["Café"]
    assert ("Café", 3) in DELIVERY_MAP["Park"]


def test_the_cafe_is_one_street_from_three_stops():
    assert neighbours(DELIVERY_MAP, "Café") == ["Park", "Library", "Station"]


def test_the_map_has_ten_stops():
    assert len(DELIVERY_MAP) == 10


def test_fewest_stops_to_riverside():
    assert fewest_stops(DELIVERY_MAP, "Café", "Riverside") == ["Café", "Park", "Market", "Riverside"]


def test_fewest_stops_to_next_door_and_to_itself():
    assert fewest_stops(DELIVERY_MAP, "Café", "Park") == ["Café", "Park"]
    assert fewest_stops(DELIVERY_MAP, "Café", "Café") == ["Café"]


def test_no_route_across_the_river():
    assert fewest_stops(DELIVERY_MAP, "Café", "Lighthouse") is None
    assert fastest_route(DELIVERY_MAP, "Café", "Lighthouse") is None


def test_which_stops_the_bike_can_reach():
    assert can_reach(DELIVERY_MAP, "Café", "Riverside")
    assert can_reach(DELIVERY_MAP, "Lighthouse", "Old Mill")
    assert not can_reach(DELIVERY_MAP, "Café", "Old Mill")


def test_the_fastest_route_is_not_the_one_with_fewest_stops():
    assert fastest_route(DELIVERY_MAP, "Café", "Riverside") == (11, ["Café", "Library", "School", "Hospital", "Riverside"])


def test_with_and_without_a_heap_agree():
    for goal in DELIVERY_MAP:
        assert fastest_route_without_heap(DELIVERY_MAP, "Café", goal) == fastest_route(DELIVERY_MAP, "Café", goal)
    town = grid_map(10)
    assert fastest_route_without_heap(town, (0, 0), (9, 9))[0] == fastest_route(town, (0, 0), (9, 9))[0]
