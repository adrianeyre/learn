from cafe.settings import SETTINGS
from practice_model import BaseModel


def test_reading_an_order_always_gives_the_same_answer():
    model = BaseModel.pretrained()
    order = SETTINGS["order-reading"]
    answers = {
        BaseModel.text_of(model.generate("Can I have a", temperature=order.temperature, top_p=order.top_p, seed=seed))
        for seed in range(10)
    }
    assert len(answers) == 1


def test_menu_descriptions_vary_with_the_seed():
    model = BaseModel.pretrained()
    menu = SETTINGS["menu-description"]
    answers = {
        BaseModel.text_of(model.generate("Try our new", temperature=menu.temperature, top_p=menu.top_p, seed=seed))
        for seed in range(10)
    }
    assert len(answers) > 3
