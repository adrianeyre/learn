from cafe import cache
from cafe.assistant import Answer
from cafe.chat import MAX_HISTORY, trim
from cafe.cost import cost


def test_cost_counts_cached_input_at_the_cheaper_price():
    fresh = Answer(text="", prompt_tokens=1_000_000, completion_tokens=0)
    cached = Answer(text="", prompt_tokens=1_000_000, cached_tokens=1_000_000, completion_tokens=0)
    assert cost(fresh) == 2.00
    assert round(cost(cached), 2) == 0.20


def test_trim_keeps_only_the_latest_messages():
    history = [{"role": "user", "content": str(i)} for i in range(10)]
    assert trim(history) == history[-MAX_HISTORY:]


def test_cache_keys_ignore_case_and_punctuation():
    assert cache.key("p", "What time do you open?") == cache.key("p", "what time do you open")
    assert cache.key("p", "What time do you open?") != cache.key("other prompt", "What time do you open?")


def test_cache_round_trip(tmp_path):
    path = tmp_path / "cache.json"
    assert cache.get("k", path) is None
    cache.put("k", "We open at 7:30am.", path)
    assert cache.get("k", path) == "We open at 7:30am."


def test_the_system_prompt_stays_first_so_it_can_be_cached():
    from cafe.assistant import messages_for

    history = [{"role": "user", "content": "Is the flapjack vegan?"}, {"role": "assistant", "content": "Yes."}]
    first, later = messages_for("Is the flapjack vegan?"), messages_for("How much is it?", history)
    assert first[0] == later[0]
