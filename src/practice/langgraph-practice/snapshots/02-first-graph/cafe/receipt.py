"""Lesson 1: the smallest useful graph. Two nodes, one after the other: look up a price, then write a receipt."""

from typing import TypedDict

from langgraph.graph import END, START, StateGraph

from cafe.shop import MENU, pounds


class Receipt(TypedDict, total=False):
    item: str
    price: int
    text: str


def look_up_price(state: Receipt) -> Receipt:
    return {"price": MENU[state["item"]]}


def write_receipt(state: Receipt) -> Receipt:
    return {"text": f"1 × {state['item']}, {pounds(state['price'])}. Thank you!"}


def build():
    graph = StateGraph(Receipt)
    graph.add_node("look_up_price", look_up_price)
    graph.add_node("write_receipt", write_receipt)
    graph.add_edge(START, "look_up_price")
    graph.add_edge("look_up_price", "write_receipt")
    graph.add_edge("write_receipt", END)
    return graph.compile()
