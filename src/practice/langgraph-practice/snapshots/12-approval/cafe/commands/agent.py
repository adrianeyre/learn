"""python -m cafe agent "MESSAGE": send the agent one message, and see every step (Lesson 4)."""

from langchain_core.messages import HumanMessage
from langgraph.checkpoint.memory import InMemorySaver

from cafe.agent import build, build_ready_made
from cafe.saving import thread
from cafe.show import show_update

HELP = "send the agent one message, printing every model call and tool call"


def add_arguments(parser) -> None:
    parser.add_argument("message")
    parser.add_argument("--ready-made", action="store_true", help="use LangChain's create_agent instead of our graph")


def run(args) -> None:
    make = build_ready_made if args.ready_made else build
    agent = make(InMemorySaver())  # pausing needs a checkpointer, even in a conversation of one message
    start = {"messages": [HumanMessage(args.message)]}
    for update in agent.stream(start, thread("one-message"), stream_mode="updates"):
        show_update(update)
