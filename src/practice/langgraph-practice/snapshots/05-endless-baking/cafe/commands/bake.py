"""python -m cafe bake HOW_MANY: run a loop, with a limit on its steps (Lesson 3)."""

from langgraph.errors import GraphRecursionError

from cafe.baking import build

HELP = "bake trays of 5 scones until there are enough"


def add_arguments(parser) -> None:
    parser.add_argument("wanted", type=int, metavar="HOW_MANY")
    parser.add_argument("--limit", type=int, default=8, help="the most steps the graph may take (default: 8)")


def run(args) -> int:
    start = {"wanted": args.wanted, "baked": 0}
    try:
        for update in build().stream(start, {"recursion_limit": args.limit}, stream_mode="updates"):
            print(f"bake_a_tray: {update['bake_a_tray']['baked']} baked")
    except GraphRecursionError as error:
        print(f"GraphRecursionError: {str(error).splitlines()[0]}")
        return 1
    print(f"Done: wanted {args.wanted}.")
    return 0
