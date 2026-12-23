"""python -m cafe team "MESSAGE": send a request to the supervisor, and follow it from desk to desk (Lesson 11)."""

from langchain_core.messages import AIMessage

from cafe.show import show_message
from cafe.team import build

HELP = "send a request to the supervisor, and follow it to the bookings and orders desks and back"


def add_arguments(parser) -> None:
    parser.add_argument("message")


def run(args) -> None:
    calls = 0
    start = {"conversation": [args.message]}
    for namespace, update in build().stream(start, stream_mode="updates", subgraphs=True):
        where = namespace[0].split(":")[0] if namespace else "supervisor"  # "bookings:a-long-id" → "bookings"
        speaker = "answer" if namespace else "Ask the Café"
        for returned in filter(None, update.values()):
            for message in [*returned.get("messages", []), *returned.get("conversation", [])]:
                calls += isinstance(message, AIMessage)
                if message.type != "human":
                    print(f"[{where}] ", end="")
                    show_message(message, speaker)
    print(f"({calls} model calls)")
