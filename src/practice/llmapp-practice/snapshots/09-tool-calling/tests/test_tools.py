import json

from cafe.assistant import ask
from cafe.tools import TOOLS, menu_price, run_tool


def call(name, arguments):
    return {"id": "call_1", "type": "function", "function": {"name": name, "arguments": arguments}}


def test_every_tool_has_a_name_description_and_schema():
    for tool in TOOLS:
        assert set(tool["function"]) == {"name", "description", "parameters"}


def test_menu_price_comes_from_the_menu():
    assert menu_price("Flat White") == {"item": "Flat white", "price": "£3.30"}
    assert menu_price("unicorn frappe") == {"item": "unicorn frappe", "error": "not on the menu"}


def test_run_tool_sends_the_result_back_as_a_tool_message():
    message = run_tool(call("menu_price", '{"item": "muffin"}'))
    assert message["role"] == "tool" and message["tool_call_id"] == "call_1"
    assert json.loads(message["content"]) == {"item": "Blueberry muffin", "price": "£2.60"}


def test_run_tool_reports_mistakes_to_the_model_instead_of_crashing():
    assert "no tool called" in run_tool(call("delete_menu", "{}"))["content"]
    assert "bad arguments" in run_tool(call("menu_price", '{"colour": "blue"}'))["content"]
    assert "bad arguments" in run_tool(call("menu_price", "not json"))["content"]


def test_the_assistant_looks_up_prices_instead_of_guessing():
    answer = ask("How much are two flat whites and a muffin?")
    assert answer.text == "Two flat whites are £6.60 and a blueberry muffin is £2.60, so that's £9.20 altogether."
    assert answer.calls == 2  # one call asks for the tools, the second answers with their results
    assert len(answer.trace) == 2
