"""The "Ask the Café" agent: a model node and a tools node, going round until the model answers (Lesson 4)."""

from langchain.agents import create_agent
from langchain.agents.middleware import wrap_tool_call
from langchain_core.messages import SystemMessage, ToolMessage
from langgraph.graph import START, MessagesState, StateGraph
from langgraph.prebuilt import ToolNode, tools_condition

from cafe.chat_model import chat_model
from cafe.shop import ShopError
from cafe.tools import TOOLS

SYSTEM = "You are Ask the Café, the Learn Café's assistant. Answer briefly and kindly."


def model(state: MessagesState) -> dict:
    """One model call: send the whole conversation, and add the reply to it."""
    with_tools = chat_model().bind_tools(TOOLS)
    return {"messages": [with_tools.invoke([SystemMessage(SYSTEM), *state["messages"]])]}


def explain(error: ShopError) -> str:
    """The café said no. Tell the model why, so it can put it right. Any other error is a bug, and stops the run."""
    return f"Error: {error}"


def build(checkpointer=None):
    graph = StateGraph(MessagesState)
    graph.add_node("model", model)
    graph.add_node("tools", ToolNode(TOOLS, handle_tool_errors=explain))
    graph.add_edge(START, "model")
    graph.add_conditional_edges("model", tools_condition)  # to "tools" if the model asked for one, or END
    graph.add_edge("tools", "model")
    return graph.compile(checkpointer=checkpointer)


@wrap_tool_call
def explain_failures(request, handler):
    """The same as `explain`, for the ready-made agent."""
    try:
        return handler(request)
    except ShopError as error:
        call = request.tool_call
        return ToolMessage(explain(error), tool_call_id=call["id"], name=call["name"], status="error")


def build_ready_made():
    """The same agent from LangChain's `create_agent`, which builds a graph like the one above for you."""
    return create_agent(chat_model(), TOOLS, system_prompt=SYSTEM, middleware=[explain_failures])
