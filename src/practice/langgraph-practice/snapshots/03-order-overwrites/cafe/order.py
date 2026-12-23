"""Lesson 2: an order as typed state. Two nodes each add an item, and each returns only what it changed."""

from typing import TypedDict

from langgraph.graph import END, START, StateGraph


class Order(TypedDict, total=False):
    food: str
    drink: str
    items: list[str]


def add_food(state: Order) -> Order:
    return {"items": [state["food"]]}


def add_drink(state: Order) -> Order:
    return {"items": [state["drink"]]}


def build():
    graph = StateGraph(Order)
    graph.add_node("add_food", add_food)
    graph.add_node("add_drink", add_drink)
    graph.add_edge(START, "add_food")
    graph.add_edge("add_food", "add_drink")
    graph.add_edge("add_drink", END)
    return graph.compile()
