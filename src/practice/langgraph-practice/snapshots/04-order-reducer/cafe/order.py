"""Lesson 2: an order as typed state. Two nodes each add an item, and each returns only what it changed.

`items` has a reducer, `operator.add`, so each node's list is joined to the ones before it. The other keys have none,
so a new value overwrites the old one.
"""

import operator
from typing import Annotated, TypedDict

from langgraph.graph import END, START, StateGraph

from cafe.shop import MENU, pounds


class OrderIn(TypedDict):
    """What the caller must send."""

    food: str
    drink: str


class OrderOut(TypedDict):
    """What the caller gets back."""

    items: list[str]
    total: str


class Order(OrderIn, OrderOut):
    """Everything the nodes share. `pence` is private: it's in neither OrderIn nor OrderOut."""

    items: Annotated[list[str], operator.add]
    pence: Annotated[int, operator.add]


def add_food(state: Order) -> dict:
    return {"items": [state["food"]], "pence": MENU[state["food"]]}


def add_drink(state: Order) -> dict:
    return {"items": [state["drink"]], "pence": MENU[state["drink"]]}


def add_up(state: Order) -> dict:
    return {"total": pounds(state["pence"])}


def build():
    graph = StateGraph(Order, input_schema=OrderIn, output_schema=OrderOut)
    graph.add_node("add_food", add_food)
    graph.add_node("add_drink", add_drink)
    graph.add_node("add_up", add_up)
    graph.add_edge(START, "add_food")
    graph.add_edge("add_food", "add_drink")
    graph.add_edge("add_drink", "add_up")
    graph.add_edge("add_up", END)
    return graph.compile()
