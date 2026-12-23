"""Lesson 4: the "Ask the Café" agent, so far only a model with no tools."""

from langchain_core.messages import SystemMessage
from langgraph.graph import END, START, MessagesState, StateGraph

from cafe.chat_model import chat_model

SYSTEM = "You are Ask the Café, the Learn Café's assistant. Answer briefly and kindly."


def model(state: MessagesState) -> dict:
    """One model call: send the whole conversation, and add the reply to it."""
    return {"messages": [chat_model().invoke([SystemMessage(SYSTEM), *state["messages"]])]}


def build():
    graph = StateGraph(MessagesState)
    graph.add_node("model", model)
    graph.add_edge(START, "model")
    graph.add_edge("model", END)
    return graph.compile()
