"""python -m cafe agent "MESSAGE": send the agent one message, and see every step (Lesson 4)."""

from langchain_core.messages import AIMessage, HumanMessage
from langgraph.checkpoint.memory import InMemorySaver

from cafe.agent import build, build_ready_made
from cafe.saving import thread
from cafe.show import show_update

HELP = "send the agent one message, printing every model call and tool call"


def add_arguments(parser) -> None:
    parser.add_argument("message")
    parser.add_argument("--ready-made", action="store_true", help="use LangChain's create_agent instead of our graph")
    parser.add_argument("--count", action="store_true", help="say how many model calls it took (Lesson 11)")


def run(args) -> None:
    make = build_ready_made if args.ready_made else build
    agent = make(InMemorySaver())  # pausing needs a checkpointer, even in a conversation of one message
    start = {"messages": [HumanMessage(args.message)]}
    for update in agent.stream(start, thread("one-message"), stream_mode="updates"):
        show_update(update)
    if args.count:
        messages = agent.get_state(thread("one-message")).values["messages"]
        print(f"({sum(isinstance(message, AIMessage) for message in messages)} model calls)")
