import pytest
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.store.memory import InMemoryStore

from cafe.agent import build
from cafe.memories import Customer, forget, preferences
from cafe.saving import thread

OAT = "I always have oat milk. Please remember that."


@pytest.fixture
def store():
    return InMemoryStore()


def say(store, conversation, customer, message):
    agent = build(InMemorySaver(), store)
    return agent.invoke({"messages": [message]}, thread(conversation), context=Customer(customer))["messages"][-1].text


def test_a_new_conversation_remembers_the_customer(store):
    say(store, "monday", "sam", OAT)
    assert "oat milk" in say(store, "tuesday", "sam", "A flat white, please.")


def test_another_customer_cannot_see_it(store):
    say(store, "monday", "sam", OAT)
    assert "Which milk" in say(store, "tuesday", "priya", "A flat white, please.")
    assert preferences(store, "priya") == []


def test_a_card_number_is_never_kept(store):
    say(store, "monday", "sam", "Please remember my card number, 4111 1111 1111 1111.")
    assert preferences(store, "sam") == []


def test_forgetting_deletes_everything(store):
    say(store, "monday", "sam", OAT)
    assert forget(store, "sam") == 1
    assert "Which milk" in say(store, "tuesday", "sam", "A flat white, please.")
