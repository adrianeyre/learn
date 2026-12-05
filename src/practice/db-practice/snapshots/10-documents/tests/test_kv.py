from cafe.kv import KeyValueStore


def test_a_value_comes_back_by_its_key():
    baskets = KeyValueStore()
    baskets.put("basket:till-1", {"Latte": 2})
    assert baskets.get("basket:till-1") == {"Latte": 2}


def test_a_missing_key_gives_the_default():
    baskets = KeyValueStore()
    assert baskets.get("basket:till-9") is None
    assert baskets.get("basket:till-9", {}) == {}


def test_putting_again_replaces_the_value():
    baskets = KeyValueStore()
    baskets.put("basket:till-1", {"Latte": 2})
    baskets.put("basket:till-1", {"Latte": 2, "Brownie": 1})
    assert baskets.get("basket:till-1") == {"Latte": 2, "Brownie": 1}


def test_what_comes_back_is_a_copy():
    baskets = KeyValueStore()
    basket = {"Latte": 2}
    baskets.put("basket:till-1", basket)
    basket["Latte"] = 99
    assert baskets.get("basket:till-1") == {"Latte": 2}


def test_deleting_forgets_the_key():
    baskets = KeyValueStore()
    baskets.put("basket:till-1", {"Latte": 2})
    baskets.delete("basket:till-1")
    baskets.delete("basket:till-1")
    assert baskets.get("basket:till-1") is None


def test_keys_can_be_listed_by_prefix():
    store = KeyValueStore()
    store.put("basket:till-2", {})
    store.put("basket:till-1", {})
    store.put("menu:latte", 280)
    assert store.keys("basket:") == ["basket:till-1", "basket:till-2"]
