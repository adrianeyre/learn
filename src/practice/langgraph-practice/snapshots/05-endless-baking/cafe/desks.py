"""Lesson 3: send each request to the right desk. A conditional edge picks the desk with a routing function."""

from typing import Literal, TypedDict

from langgraph.graph import END, START, StateGraph


class Request(TypedDict, total=False):
    text: str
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


def orders(state: Request) -> Request:
    return {"answer": "Your order is in."}


def build():
    graph = StateGraph(Request)
    graph.add_node("menu", menu)
    graph.add_node("bookings", bookings)
    graph.add_node("orders", orders)
    graph.add_conditional_edges(START, choose_desk)
    graph.add_edge("menu", END)
    graph.add_edge("bookings", END)
    graph.add_edge("orders", END)
    return graph.compile()
