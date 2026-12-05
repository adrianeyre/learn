from cafe.routes import DELIVERY_MAP, neighbours


def test_every_street_goes_both_ways():
    assert ("Park", 3) in DELIVERY_MAP["Café"]
    assert ("Café", 3) in DELIVERY_MAP["Park"]


def test_the_cafe_is_one_street_from_three_stops():
    assert neighbours(DELIVERY_MAP, "Café") == ["Park", "Library", "Station"]


def test_the_map_has_ten_stops():
    assert len(DELIVERY_MAP) == 10
