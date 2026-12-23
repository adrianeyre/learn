"""python -m cafe state THREAD: look at the latest checkpoint of a conversation (Lesson 5)."""

from cafe.agent import build
from cafe.saving import checkpointer, thread

HELP = "show what's saved for a conversation, and what runs next"


def add_arguments(parser) -> None:
    parser.add_argument("thread")


def run(args) -> None:
    agent = build(checkpointer())
    saved = agent.get_state(thread(args.thread))
    checkpoints = list(agent.get_state_history(thread(args.thread)))
    if not checkpoints:
        print(f"Nothing is saved for {args.thread}.")
        return
    print(f"checkpoints: {len(checkpoints)}")
    print(f"next: {', '.join(saved.next) or 'nothing, the run has finished'}")
    print("messages:")
    for message in saved.values["messages"]:
        calls = ", ".join(call["name"] for call in getattr(message, "tool_calls", []))
        print(f"  {message.type}: {message.text or f'(asks for {calls})'}")
