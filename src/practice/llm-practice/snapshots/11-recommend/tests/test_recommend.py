from cafe.recommend import recommend
from practice_model import cosine_similarity, embed


def test_similar_drinks_are_closer_than_a_drink_and_a_cake():
    latte = embed("latte").vector
    assert cosine_similarity(latte, embed("flat white").vector) > cosine_similarity(latte, embed("carrot cake").vector)


def test_recommends_other_milky_coffees_with_a_latte():
    assert recommend("latte") == ["flat white", "cappuccino", "mocha"]


def test_never_recommends_the_item_itself():
    assert "brownie" not in recommend("brownie")
