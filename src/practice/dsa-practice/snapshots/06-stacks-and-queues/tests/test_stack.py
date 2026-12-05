import pytest

from cafe.handmade.stack import Stack


def test_last_in_first_out():
    cups = Stack()
    for cup in ("blue", "green", "red"):
        cups.push(cup)
    assert cups.peek() == "red"
    assert [cups.pop(), cups.pop(), cups.pop()] == ["red", "green", "blue"]
    assert len(cups) == 0


def test_an_empty_stack():
    with pytest.raises(IndexError):
        Stack().pop()
    with pytest.raises(IndexError):
        Stack().peek()


def test_undo_like_the_till():
    history = Stack()
    for item in ("Latte", "Croissant", "Brownie"):
        history.push(item)
    assert history.pop() == "Brownie"  # undo the last thing first
    history.push("Carrot Cake")
    assert history.pop() == "Carrot Cake"
    assert len(history) == 2
