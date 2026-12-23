"""Lesson 11: two small agents, each with its own instructions and only the tools for its job.

`bookings` takes a `job` and gives back a `report`, the same two keys the team's state has, so it can be added to the
team as a node. `orders` is LangChain's ready-made agent, which only knows about `messages`, so the team wraps it.
"""

from typing import Annotated, TypedDict

from langchain.agents import create_agent
from langchain_core.messages import AnyMessage, HumanMessage, SystemMessage
from langgraph.graph import END, START, StateGraph, add_messages
from langgraph.prebuilt import ToolNode, tools_condition

from cafe.chat_model import chat_model
from cafe.tools import book_table, find_table, place_order

BOOKINGS_SYSTEM = "You work at the Learn Café's bookings desk. Do the job you're given, then say what you did."
ORDERS_SYSTEM = "You work at the Learn Café's orders desk. Do the job you're given, then say what you did."


class Job(TypedDict):
    """The keys a desk shares with the team."""

    job: str
    report: str


class Desk(Job):
    """The bookings desk's own state. The team has no `messages` key, so the desk's messages never reach it."""

    messages: Annotated[list[AnyMessage], add_messages]


def read_job(state: Desk) -> dict:
    return {"messages": [HumanMessage(state["job"])]}


def bookings_model(state: Desk) -> dict:
    with_tools = chat_model().bind_tools([find_table, book_table])
    return {"messages": [with_tools.invoke([SystemMessage(BOOKINGS_SYSTEM), *state["messages"]])]}


def write_report(state: Desk) -> dict:
    return {"report": state["messages"][-1].text}


def build_bookings():
    graph = StateGraph(Desk)
    graph.add_node("read_job", read_job)
    graph.add_node("model", bookings_model)
    graph.add_node("tools", ToolNode([find_table, book_table]))
    graph.add_node("write_report", write_report)
    graph.add_edge(START, "read_job")
    graph.add_edge("read_job", "model")
    graph.add_conditional_edges("model", tools_condition, {"tools": "tools", END: "write_report"})
    graph.add_edge("tools", "model")
    graph.add_edge("write_report", END)
    return graph.compile()


def build_orders():
    return create_agent(chat_model(), [place_order], system_prompt=ORDERS_SYSTEM)
