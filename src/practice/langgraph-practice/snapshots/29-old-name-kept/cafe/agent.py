"""The "Ask the Café" agent: a model node and a tools node, going round until the model answers (Lesson 4).

A tool that gives money back never runs until a person says yes: `next_step` sends it to
`manager_decides`, which pauses the graph with `interrupt()` until someone resumes it (Lesson 6).

Before the model, `remember` and `recall` write and read what the café knows about this customer (Lesson 8).
"""

from typing import Literal

from langchain.agents import create_agent
from langchain.agents.middleware import HumanInTheLoopMiddleware, wrap_tool_call
from langchain_core.messages import SystemMessage, ToolMessage
from langgraph.graph import END, START, StateGraph
from langgraph.prebuilt import ToolNode
from langgraph.types import Command, interrupt

from cafe import shop
from cafe.chat_model import chat_model
from cafe.memories import Conversation, Customer, recall, remember
from cafe.shop import ShopError
from cafe.tools import TOOLS

SYSTEM = "You are Ask the Café, the Learn Café's assistant. Answer briefly and kindly."
NEEDS_A_PERSON = {"refund_order"}


def model(state: Conversation) -> dict:
    """One model call: send the whole conversation, and add the reply to it."""
    system = SYSTEM
    if state.get("preferences"):
        system += " This customer asked us to remember: " + "; ".join(state["preferences"]) + "."
    with_tools = chat_model().bind_tools(TOOLS)
    return {"messages": [with_tools.invoke([SystemMessage(system), *state["messages"]])]}


def next_step(state: Conversation) -> Literal["manager_decides", "tools", "__end__"]:
    """After the model: finish, run its tools, or ask a person first."""
    calls = state["messages"][-1].tool_calls
    if not calls:
        return END
    if any(call["name"] in NEEDS_A_PERSON for call in calls):
        return "manager_decides"
    return "tools"


def manager_decides(state: Conversation) -> Command[Literal["tools", "model"]]:
    """Pause until a person decides. On resume, this whole function runs again from its first line, so
    nothing before `interrupt()` may have a side effect."""
    asked = state["messages"][-1]
    decision = interrupt([{"tool": call["name"], **call["args"]} for call in asked.tool_calls])
    if decision["type"] == "approve":
        print_slips(asked.tool_calls)
        return Command(goto="tools")
    if decision["type"] == "edit":  # the same calls, with the person's changes, in place of the model's message
        calls = [{**call, "args": {**call["args"], **decision["changes"]}} for call in asked.tool_calls]
        print_slips(calls)
        return Command(goto="tools", update={"messages": [asked.model_copy(update={"tool_calls": calls})]})
    refusals = [
        ToolMessage("A member of staff said no.", tool_call_id=call["id"], name=call["name"], status="error")
        for call in asked.tool_calls
    ]
    return Command(goto="model", update={"messages": refusals})


def print_slips(calls: list) -> None:
    """A paper slip for the till drawer, one for each refund."""
    for call in calls:
        if call["name"] == "refund_order":
            shop.current.log(f"printed a refund slip for {call['args']['order_id']}")


def explain(error: ShopError) -> str:
    """The café said no. Tell the model why, so it can put it right. Any other error is a bug, and stops the run."""
    return f"Error: {error}"


def build(checkpointer=None, store=None):
    graph = StateGraph(Conversation, context_schema=Customer)
    graph.add_node("remember", remember)
    graph.add_node("recall", recall)
    graph.add_node("model", model)
    graph.add_node("manager_decides", manager_decides)
    graph.add_node("ask_person", manager_decides)  # the old name: conversations paused before the change wait here
    graph.add_node("tools", ToolNode(TOOLS, handle_tool_errors=explain))
    graph.add_edge(START, "remember")
    graph.add_edge("remember", "recall")
    graph.add_edge("recall", "model")
    graph.add_conditional_edges("model", next_step)
    graph.add_edge("tools", "model")
    return graph.compile(checkpointer=checkpointer, store=store)


@wrap_tool_call
def explain_failures(request, handler):
    """The same as `explain`, for the ready-made agent."""
    try:
        return handler(request)
    except ShopError as error:
        call = request.tool_call
        return ToolMessage(explain(error), tool_call_id=call["id"], name=call["name"], status="error")


def build_ready_made(checkpointer=None):
    """The same agent from LangChain's `create_agent`, which builds a graph like the one above for you."""
    ask_first = HumanInTheLoopMiddleware(interrupt_on={name: True for name in NEEDS_A_PERSON})
    return create_agent(
        chat_model(),
        TOOLS,
        system_prompt=SYSTEM,
        middleware=[ask_first, explain_failures],
        checkpointer=checkpointer,
    )
