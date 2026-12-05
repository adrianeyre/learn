from cafe.assistant import ask
from cafe.prompts import question_prompt


def test_the_prompt_has_each_part():
    prompt = question_prompt("Is the flapjack vegan?")
    assert prompt.startswith("Answer a customer's question")  # the instruction
    assert "<menu>" in prompt and "Flapjack: contains gluten; vegan" in prompt  # the context
    assert "<question>\nIs the flapjack vegan?\n</question>" in prompt  # the input, between delimiters
    assert prompt.endswith("in British English.")  # the output format


def test_answers_come_from_the_cafe_information():
    assert ask("Is the flapjack vegan?") == "Yes, our flapjack is vegan. It does contain gluten, from the oats."
    assert ask("Do you sell bagels?").startswith("Sorry, we don't sell bagels.")
