from cafe.budget import fits
from practice_model import count_tokens


def test_common_words_are_one_token_each():
    assert count_tokens("Can I have a latte?") == 6


def test_rare_words_take_more_tokens_than_common_ones():
    assert count_tokens(" affogato") > count_tokens(" espresso")


def test_accented_letters_take_more_tokens():
    assert count_tokens("cafe") < count_tokens("café")


def test_a_description_fits_the_budget():
    assert fits("espresso with lots of steamed milk")
    assert not fits("espresso with steamed milk and a thick layer of foam, dusted with chocolate")
