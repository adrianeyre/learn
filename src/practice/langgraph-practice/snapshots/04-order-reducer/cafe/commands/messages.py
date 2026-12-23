"""python -m cafe messages: see how MessagesState joins messages up (Lesson 2)."""

from langchain_core.messages import AIMessage, HumanMessage
from langgraph.graph import END, START, MessagesState, StateGraph

HELP = "show how MessagesState adds a new message, and replaces one with the same id"


def reply(state: MessagesState) -> dict:
    return {"messages": [AIMessage("One tea coming up.")]}


def correct(state: MessagesState) -> dict:
    return {"messages": [HumanMessage("A hot chocolate, please.", id="first")]}


def add_arguments(parser) -> None:
    pass


def run(args) -> None:
    graph = StateGraph(MessagesState)
    graph.add_node("reply", reply)
    graph.add_node("correct", correct)
    graph.add_edge(START, "reply")
    graph.add_edge("reply", "correct")
    graph.add_edge("correct", END)
    start = {"messages": [HumanMessage("A tea, please.", id="first")]}
    for number, state in enumerate(graph.compile().stream(start, stream_mode="values")):
        print(f"after {['the start', 'reply', 'correct'][number]}:")
        for message in state["messages"]:
            print(f"  {message.type}: {message.text}")
