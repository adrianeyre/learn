"""python -m cafe agent "MESSAGE": send the agent one message, and see every step (Lesson 4)."""

from langchain_core.messages import HumanMessage

from cafe.agent import build
from cafe.show import show_update

HELP = "send the agent one message, printing every model call and tool call"


def add_arguments(parser) -> None:
    parser.add_argument("message")


def run(args) -> None:
    for update in build().stream({"messages": [HumanMessage(args.message)]}, stream_mode="updates"):
        show_update(update)
