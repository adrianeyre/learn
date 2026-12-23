"""Lesson 12: send an order to a kitchen that can be slow, busy or cut off, and keep the order safe.

- busy: `retry_policy` tries again, a little later each time
- no answer: `timeout` gives up waiting (it only works on `async` nodes)
- still no good: `error_handler` runs instead, so the customer gets an answer
- the program stops: run the thread again with `None`, and it carries on from the last checkpoint. The order's
  `request_id` was saved before the kitchen was asked, so asking twice never cooks twice.
"""

import uuid
from typing import TypedDict

from langgraph.errors import NodeError
from langgraph.graph import END, START, StateGraph
from langgraph.runtime import Runtime
from langgraph.types import Command, RetryPolicy

from cafe.pretend_kitchen import KitchenBusy, PretendKitchen


class KitchenOrder(TypedDict, total=False):
    item: str
    request_id: str
    order_id: str
    answer: str


def take_order(state: KitchenOrder) -> KitchenOrder:
    """Makes the id in its own step, so it's saved in a checkpoint before anything uses it."""
    return {"item": state["item"].lower(), "request_id": uuid.uuid4().hex}


async def send_to_kitchen(state: KitchenOrder, runtime: Runtime[PretendKitchen]) -> KitchenOrder:
    return {"order_id": await runtime.context.cook(state["item"], state["request_id"])}


def apologise(state: KitchenOrder, error: NodeError) -> Command:
    """Runs when `send_to_kitchen` has failed for good."""
    answer = f"Sorry, the kitchen can't make your {state['item']} just now. ({type(error.error).__name__})"
    return Command(update={"answer": answer}, goto=END)


def tell_customer(state: KitchenOrder) -> KitchenOrder:
    return {"answer": f"Your {state['item']} is being made ({state['order_id']})."}


def build(checkpointer=None):
    graph = StateGraph(KitchenOrder, context_schema=PretendKitchen)
    graph.add_node("take_order", take_order)
    graph.add_node(
        "send_to_kitchen",
        send_to_kitchen,
        retry_policy=RetryPolicy(retry_on=KitchenBusy, max_attempts=3, initial_interval=0.1),
        timeout=1,  # seconds for each try
        error_handler=apologise,
    )
    graph.add_node("tell_customer", tell_customer)
    graph.add_edge(START, "take_order")
    graph.add_edge("take_order", "send_to_kitchen")
    graph.add_edge("send_to_kitchen", "tell_customer")
    graph.add_edge("tell_customer", END)
    return graph.compile(checkpointer=checkpointer)
