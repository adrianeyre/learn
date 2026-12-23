"""python -m cafe chat THREAD "MESSAGE" ...: talk to the agent in a conversation with a name (Lesson 5)."""

from langchain_core.messages import HumanMessage

from cafe import shop
from cafe.agent import build
from cafe.memories import Customer
from cafe.saving import checkpointer, store, thread
from cafe.show import show_update

HELP = "say one or more things to the agent in the conversation called THREAD"


def add_arguments(parser) -> None:
    parser.add_argument("thread")
    parser.add_argument("messages", nargs="+", metavar="MESSAGE")
    parser.add_argument("--customer", metavar="NAME", help="who is signed in, so the café can remember them (Lesson 8)")


def run(args) -> None:
    shop.open_saved()
    agent = build(checkpointer(), store())
    customer = Customer(args.customer) if args.customer else None
    for message in args.messages:
        print(f"{args.customer or args.thread}: {message}")
        start = {"messages": [HumanMessage(message)]}
        for update in agent.stream(start, thread(args.thread), context=customer, stream_mode="updates"):
            show_update(update)
