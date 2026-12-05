"""Lesson 6: conversation history, working state and long-term memory."""

from cafe import memory


def test_history_over_budget_is_summarised_keeping_the_latest_turn():
    history = [{"role": "user", "content": "Hi, it's Sam. What's on the menu today?"}]
    history += [{"role": "assistant", "content": "word " * 1000}]
    history += [{"role": "user", "content": "Is the tomato soup vegan?"}, {"role": "assistant", "content": "No."}]
    fitted = memory.fit(history)
    assert fitted[0]["content"].startswith("Summary of the conversation so far: Sam (customer C-1004)")
    assert fitted[1:] == history[2:]
    assert memory.history_tokens(fitted) < memory.BUDGET


def test_long_term_memory_keeps_preferences_but_never_payment_details():
    sam = memory.LongTermMemory("C-1004")
    assert sam.remember("Sam always has oat milk in a flat white") == {"saved": "Sam always has oat milk in a flat white"}
    assert "error" in sam.remember("Sam's card number is 4111 1111 1111 1111")
    assert sam.facts() == ["Sam always has oat milk in a flat white"]


def test_working_state_is_kept_by_code():
    state = {}
    memory.update_state(state, "book_table", {"booked": "T1", "people": 2, "time": "12:30"})
    memory.update_state(state, "place_order", {"order_id": "O-1101"})
    assert state == {"booking": "T1 for 2 at 12:30", "orders": ["O-1101"]}
