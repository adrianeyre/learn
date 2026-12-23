from cafe.agent import build
from cafe.saving import checkpointer, thread


def say(agent, name, message):
    return agent.invoke({"messages": [message]}, thread(name))["messages"][-1].text


def test_a_thread_remembers_and_another_does_not():
    agent = build(checkpointer())
    say(agent, "sam", "Hello, I'm Sam. Is there any lemon cake left?")
    assert say(agent, "sam", "What's my name?") == "You're Sam."
    assert say(agent, "priya", "What's my name?") == "You haven't told me your name yet."


def test_a_thread_is_still_there_after_a_restart():
    say(build(checkpointer()), "sam", "Hello, I'm Sam. Is there any lemon cake left?")
    restarted = build(checkpointer())
    assert say(restarted, "sam", "What's my name?") == "You're Sam."
    assert restarted.get_state(thread("sam")).next == ()
