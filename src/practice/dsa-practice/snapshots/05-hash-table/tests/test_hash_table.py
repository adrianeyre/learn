import pytest

from cafe.handmade.hash_table import HashTable, simple_hash
from cafe.menu import MENU


def menu_table(buckets=8):
    table = HashTable(buckets)
    for item in MENU:
        table.put(item.name, item.price)
    return table


def test_the_same_key_always_hashes_to_the_same_number():
    assert simple_hash("Latte") == simple_hash("Latte") == 73_192_496
    assert simple_hash("Latte") != simple_hash("latte")


def test_put_and_get():
    table = menu_table()
    assert len(table) == 22
    assert table.get("Latte") == 320
    assert "Brownie" in table
    assert "Pumpkin Spice Latte" not in table
    assert table.get("Pumpkin Spice Latte") is None


def test_putting_a_key_again_replaces_its_value():
    table = menu_table()
    table.put("Latte", 330)
    assert table.get("Latte") == 330
    assert len(table) == 22


def test_22_items_in_8_buckets_must_collide():
    sizes = menu_table(8).bucket_sizes()
    assert sum(sizes) == 22
    assert max(sizes) > 1


def test_more_buckets_means_fewer_collisions():
    assert max(menu_table(64).bucket_sizes()) < max(menu_table(8).bucket_sizes())


def test_a_list_cannot_be_a_key():
    with pytest.raises(TypeError, match="unhashable type: 'list'"):
        HashTable().put(["Latte", "Croissant"], 580)


def test_a_tuple_can_be_a_key():
    table = HashTable()
    table.put(("Latte", "Croissant"), 580)
    assert table.get(("Latte", "Croissant")) == 580
