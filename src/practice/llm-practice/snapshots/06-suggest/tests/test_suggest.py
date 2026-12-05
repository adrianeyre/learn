from cafe.suggest import suggestions
from practice_model import BaseModel


def test_suggests_the_likeliest_next_words_in_order():
    assert suggestions("Can I have a") == ["latte", "flat", "slice"]


def test_greedy_generation_is_the_same_every_time():
    model = BaseModel.pretrained()
    first = BaseModel.text_of(model.generate("Our most popular drink is the", temperature=0))
    second = BaseModel.text_of(model.generate("Our most popular drink is the", temperature=0))
    assert first == second == " latte."
