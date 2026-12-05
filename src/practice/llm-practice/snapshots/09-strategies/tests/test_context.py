from cafe.context import REPLY_ROOM, conversation, retrieve, summarise, tokens_in, trim
from practice_model import CONTEXT_WINDOW


def mentions_allergy(messages):
    return any("nut allergy" in m["content"] for m in messages)


def test_the_whole_conversation_is_too_big_for_the_window():
    assert tokens_in(conversation()) > CONTEXT_WINDOW


def test_trimming_fits_the_window_but_loses_the_allergy():
    kept, _ = trim(conversation())
    assert tokens_in(kept) <= CONTEXT_WINDOW - REPLY_ROOM
    assert kept[0]["role"] == "system"
    assert not mentions_allergy(kept)


def test_summarising_keeps_the_allergy():
    kept, _ = summarise(conversation())
    assert tokens_in(kept) <= CONTEXT_WINDOW - REPLY_ROOM
    assert mentions_allergy(kept)


def test_retrieving_brings_the_allergy_back():
    kept, _ = retrieve(conversation())
    assert tokens_in(kept) <= CONTEXT_WINDOW - REPLY_ROOM
    assert mentions_allergy(kept)
