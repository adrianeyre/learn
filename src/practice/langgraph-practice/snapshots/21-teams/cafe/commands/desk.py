"""python -m cafe desk "JOB": give the bookings desk one job, on its own (Lesson 11)."""

from cafe.desk_agents import build_bookings
from cafe.show import show_update

HELP = "give the bookings desk one job, with no supervisor"


def add_arguments(parser) -> None:
    parser.add_argument("job")


def run(args) -> None:
    for update in build_bookings().stream({"job": args.job}, stream_mode="updates"):
        for returned in update.values():
            if "report" in returned:
                print(f"report: {returned['report']}")
                return
        show_update(update, speaker="answer")
