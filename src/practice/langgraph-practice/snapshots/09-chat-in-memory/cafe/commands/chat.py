"""python -m cafe chat THREAD "MESSAGE" ...: talk to the agent in a conversation with a name (Lesson 5)."""

from langchain_core.messages import HumanMessage

from cafe import shop
from cafe.agent import build
from cafe.saving import checkpointer, thread
from cafe.show import show_update

HELP = "say one or more things to the agent in the conversation called THREAD"


def add_arguments(parser) -> None:
    parser.add_argument("thread")
    parser.add_argument("messages", nargs="+", metavar="MESSAGE")


def run(args) -> None:
    shop.open_saved()
    agent = build(checkpointer())
    for message in args.messages:
        print(f"{args.thread}: {message}")
        for update in agent.stream({"messages": [HumanMessage(message)]}, thread(args.thread), stream_mode="updates"):
            show_update(update)
