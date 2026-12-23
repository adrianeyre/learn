"""Lesson 13: the refund flow again, as ordinary Python functions, with the Functional API.

`@entrypoint` marks the function that is the whole workflow, and `@task` marks each step worth saving. There are no
nodes, no edges and no state class: `if` and plain variables do that work.
"""

import time

from langgraph.func import entrypoint, task
from langgraph.types import interrupt

from cafe import shop


@task
def look_up_order(order_id: str) -> dict:
    print("  task: look_up_order", flush=True)
    return shop.current.order(order_id)


@task
def look_up_customer(name: str) -> int:
    """How many orders this customer has made. It asks a slower system."""
    time.sleep(0.2)
    print("  task: look_up_customer", flush=True)
    return sum(order["customer"] == name for order in shop.current.orders.values())


@task
def pay_back(order_id: str, pence: int) -> str:
    print("  task: pay_back", flush=True)
    shop.current.refund(order_id, pence)
    return shop.pounds(pence)


def build(checkpointer=None):
    @entrypoint(checkpointer=checkpointer)
    def refund(request: dict, *, previous: int | None = None) -> entrypoint.final[str, int]:
        """`previous` is what the last run on this thread saved: how many refunds this customer has had."""
        so_far = previous or 0
        order = look_up_order(request["order_id"])  # each call starts at once and gives back a future…
        orders_made = look_up_customer(request["customer"])
        total, orders = order.result()["total"], orders_made.result()  # …and result() waits for it

        question = f"Refund {shop.pounds(total)} to {request['customer']}? Orders: {orders}, refunds: {so_far}"
        if interrupt(question) != "yes":
            return entrypoint.final(value="No refund this time.", save=so_far)
        return entrypoint.final(value=f"Refunded {pay_back(request['order_id'], total).result()}.", save=so_far + 1)

    return refund
