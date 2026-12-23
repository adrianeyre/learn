"""Lesson 7: takeaway orders by text message, in three steps: read the message, price it, place the order."""

import re
from typing import TypedDict

from langgraph.graph import END, START, StateGraph

from cafe import shop


class Takeaway(TypedDict, total=False):
    text: str
    item: str
    quantity: int
    total: str
    order_id: str


def read_message(state: Takeaway) -> Takeaway:
    item = next(name for name in shop.MENU if name in state["text"])
    return {"item": item, "quantity": int(re.search(r"\d+", state["text"])[0])}  # the first number, not the last


def price(state: Takeaway) -> Takeaway:
    return {"total": shop.pounds(shop.MENU[state["item"]] * state["quantity"])}


def place_order(state: Takeaway) -> Takeaway:
    """The step with a side effect: the kitchen starts cooking."""
    return {"order_id": shop.current.place_order("takeaway", {state["item"]: state["quantity"]})}


def build(checkpointer=None):
    graph = StateGraph(Takeaway)
    graph.add_node("read_message", read_message)
    graph.add_node("price", price)
    graph.add_node("place_order", place_order)
    graph.add_edge(START, "read_message")
    graph.add_edge("read_message", "price")
    graph.add_edge("price", "place_order")
    graph.add_edge("place_order", END)
    return graph.compile(checkpointer=checkpointer)
