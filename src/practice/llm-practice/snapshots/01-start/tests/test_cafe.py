import json

from cafe.__main__ import main
from cafe.common import MODEL, find_item, menu


def test_every_menu_item_has_a_price_and_allergens():
    for item in menu():
        assert item["price"] > 0
        assert isinstance(item["allergens"], list)


def test_the_carrot_cake_contains_walnuts():
    assert "nuts (walnuts)" in find_item("Carrot cake")["allergens"]


def test_every_authored_response_has_a_prompt_and_an_answer():
    for path in MODEL.glob("*.json"):
        for entry in json.loads(path.read_text(encoding="utf-8"))["responses"]:
            assert entry["prompt"]
            assert entry.get("reply") or entry.get("json") is not None or entry.get("tool_calls")


def test_ask_prints_the_authored_answer(capsys):
    assert main(["ask", "What's in a flat white?"]) == 0
    assert "double espresso" in capsys.readouterr().out


def test_ask_admits_when_it_has_no_answer(capsys):
    main(["ask", "Who won the football last night?"])
    assert "I'm the Practice Model" in capsys.readouterr().out
