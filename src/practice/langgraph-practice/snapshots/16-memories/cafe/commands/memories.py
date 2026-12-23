"""python -m cafe memories CUSTOMER [--forget]: what the café remembers about a customer (Lesson 8)."""

from cafe.memories import forget, preferences
from cafe.saving import store

HELP = "list what the café remembers about a customer, or delete it all"


def add_arguments(parser) -> None:
    parser.add_argument("customer")
    parser.add_argument("--forget", action="store_true", help="delete everything kept about this customer")


def run(args) -> None:
    if args.forget:
        print(f"Memories deleted: {forget(store(), args.customer)}")
        return
    for memory in preferences(store(), args.customer) or ["(nothing)"]:
        print(memory)
