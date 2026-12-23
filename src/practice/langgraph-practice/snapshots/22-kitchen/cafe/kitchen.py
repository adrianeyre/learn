"""Lesson 12: send an order to a kitchen that can be slow, busy or cut off."""

from typing import TypedDict

from langgraph.graph import END, START, StateGraph
from langgraph.runtime import Runtime

from cafe.pretend_kitchen import PretendKitchen


class KitchenOrder(TypedDict, total=False):
    item: str
    order_id: str
    answer: str


def take_order(state: KitchenOrder) -> KitchenOrder:
    return {"item": state["item"].lower()}


async def send_to_kitchen(state: KitchenOrder, runtime: Runtime[PretendKitchen]) -> KitchenOrder:
    return {"order_id": await runtime.context.cook(state["item"])}


def tell_customer(state: KitchenOrder) -> KitchenOrder:
    return {"answer": f"Your {state['item']} is being made ({state['order_id']})."}


def build(checkpointer=None):
    graph = StateGraph(KitchenOrder, context_schema=PretendKitchen)
    graph.add_node("take_order", take_order)
    graph.add_node("send_to_kitchen", send_to_kitchen)
    graph.add_node("tell_customer", tell_customer)
    graph.add_edge(START, "take_order")
    graph.add_edge("take_order", "send_to_kitchen")
    graph.add_edge("send_to_kitchen", "tell_customer")
    graph.add_edge("tell_customer", END)
    return graph.compile(checkpointer=checkpointer)
