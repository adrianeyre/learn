"""Lesson 3: send each request to the right desk.

A conditional edge picks the first desk with a routing function, which only reads the state. The orders desk returns a
`Command`, which updates the state and chooses the next node together.
"""

from typing import Literal, TypedDict

from langgraph.graph import END, START, StateGraph
from langgraph.types import Command

from cafe.shop import STOCK


class Request(TypedDict, total=False):
    text: str
    item: str
    answer: str


def choose_desk(state: Request) -> Literal["menu", "bookings", "orders"]:
    """The routing function: it reads the state and returns the name of the next node. It changes nothing."""
    text = state["text"].lower()
    if "table" in text or "book" in text:
        return "bookings"
    if "order" in text:
        return "orders"
    return "menu"


def menu(state: Request) -> Request:
    return {"answer": "The menu is on the board."}


def bookings(state: Request) -> Request:
    return {"answer": "Which day and time would you like?"}


def orders(state: Request) -> Command[Literal["take_order", "sold_out"]]:
    """Find the item, remember it, and go to a different node if there's none left."""
    item = next((name for name in STOCK if name in state["text"].lower()), "tea")
    return Command(update={"item": item}, goto="take_order" if STOCK[item] else "sold_out")


def take_order(state: Request) -> Request:
    return {"answer": f"One {state['item']}, coming up."}


def sold_out(state: Request) -> Request:
    return {"answer": f"Sorry, we've sold out of {state['item']}s."}


def build():
    graph = StateGraph(Request)
    graph.add_node("menu", menu)
    graph.add_node("bookings", bookings)
    graph.add_node("orders", orders)
    graph.add_node("take_order", take_order)
    graph.add_node("sold_out", sold_out)
    graph.add_conditional_edges(START, choose_desk)
    for last in ("menu", "bookings", "take_order", "sold_out"):
        graph.add_edge(last, END)
    return graph.compile()
