"""python -m cafe refund CUSTOMER ORDER, then --yes or --no: the refund flow as plain functions (Lesson 13)."""

from langgraph.types import Command

from cafe import shop
from cafe.refund_steps import build
from cafe.saving import checkpointer, thread

HELP = "ask for a refund with the Functional API, then say --yes or --no to it"


def add_arguments(parser) -> None:
    parser.add_argument("customer")
    parser.add_argument("order", nargs="?")
    answer = parser.add_mutually_exclusive_group()
    answer.add_argument("--yes", dest="answer", action="store_const", const="yes")
    answer.add_argument("--no", dest="answer", action="store_const", const="no")


def run(args) -> int:
    if bool(args.order) == bool(args.answer):
        print("Give an ORDER to ask for a refund, or --yes or --no to answer.")
        return 2
    shop.open_saved()
    refund = build(checkpointer())
    config = thread(f"refund {args.customer}")
    if args.answer and not refund.get_state(config).interrupts:
        print("Nothing is waiting.")
        return 1
    start = Command(resume=args.answer) if args.answer else {"customer": args.customer, "order_id": args.order}
    result = refund.invoke(start, config)
    waiting = refund.get_state(config).interrupts
    print(f"⏸ {waiting[0].value}" if waiting else result)
    return 0
