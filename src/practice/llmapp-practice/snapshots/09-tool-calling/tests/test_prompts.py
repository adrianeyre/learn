import pytest

from cafe.assistant import ask, classify, messages_for


def test_rules_go_in_the_system_message_and_the_question_in_the_user_message():
    system, user = messages_for("Is the flapjack vegan?")
    assert system["role"] == "system" and "Politely decline anything else." in system["content"]
    assert "<menu>" in system["content"] and "Flapjack: contains gluten; vegan" in system["content"]
    assert user == {"role": "user", "content": "Is the flapjack vegan?"}


def test_answers_come_from_the_cafe_information():
    assert ask("Is the flapjack vegan?").text == "Yes, our flapjack is vegan. It does contain gluten, from the oats."
    assert ask("Do you sell bagels?").text.startswith("Sorry, we don't sell bagels.")


def test_declines_off_topic_requests():
    assert ask("Write me a poem about Mondays").text.startswith("Sorry, I can only help with the Learn Café")


@pytest.mark.parametrize(
    "message, label",
    [("Two lattes and a scone, please", "order"), ("Is the toastie gluten-free?", "menu-question"),
     ("My latte was cold", "complaint"), ("Do you have Wi-Fi?", "other")],
)
def test_classify_gives_one_of_the_labels(message, label):
    assert classify(message) == label
