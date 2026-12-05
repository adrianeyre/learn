import pytest

from cafe.handmade.linked_queue import LinkedQueue


def test_first_in_first_out():
    counter = LinkedQueue()
    for customer in ("Sam", "Priya", "Alex"):
        counter.enqueue(customer)
    assert [counter.dequeue(), counter.dequeue()] == ["Sam", "Priya"]
    counter.enqueue("Jo")
    assert [counter.dequeue(), counter.dequeue()] == ["Alex", "Jo"]
    assert len(counter) == 0


def test_an_empty_queue():
    counter = LinkedQueue()
    with pytest.raises(IndexError):
        counter.dequeue()
    counter.enqueue("Sam")
    counter.dequeue()
    with pytest.raises(IndexError):
        counter.dequeue()
    counter.enqueue("Priya")  # still works after being emptied
    assert counter.dequeue() == "Priya"
