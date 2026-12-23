"""Lesson 10: check everything a party needs at the same time, instead of one thing after another."""

import operator
from typing import Annotated, TypedDict

from langgraph.graph import END, START, StateGraph

from cafe import shop


class Party(TypedDict, total=False):
    people: int
    items: list[str]
    checks: Annotated[list[str], operator.add]  # two nodes write here in one step, so it needs a reducer
    report: str


def check_table(state: Party) -> Party:
    table = shop.current.free_table(state["people"], "13:00")
    return {"checks": [f"table: {table or 'none free'}"]}


def check_items(state: Party) -> Party:
    short = [item for item in state["items"] if shop.current.left(item) < state["people"]]
    return {"checks": [f"items: {'not enough ' + ', '.join(short) if short else 'fine'}"]}


def write_report(state: Party) -> Party:
    return {"report": "\n".join(sorted(state["checks"]))}


def build():
    graph = StateGraph(Party)
    graph.add_node("check_table", check_table)
    graph.add_node("check_items", check_items)
    graph.add_node("write_report", write_report)
    graph.add_edge(START, "check_table")  # two edges out of START: both nodes run in the same step
    graph.add_edge(START, "check_items")
    graph.add_edge(["check_table", "check_items"], "write_report")  # waits for both
    graph.add_edge("write_report", END)
    return graph.compile()
