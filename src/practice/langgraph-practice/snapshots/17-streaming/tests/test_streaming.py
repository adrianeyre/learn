import asyncio

from cafe.agent import build

START = {"messages": ["Order a cheese toastie for Sam"]}


def test_updates_come_one_step_at_a_time():
    steps = [node for update in build().stream(START, stream_mode="updates") for node in update]
    assert steps == ["remember", "recall", "model", "tools", "model"]


def test_messages_arrive_in_pieces_that_make_the_answer():
    pieces = [m.text for m, where in build().stream(START, stream_mode="messages") if where["langgraph_node"] == "model"]
    assert "".join(pieces) == "Your cheese toastie is on its way, Sam."
    assert len([p for p in pieces if p]) > 5


def test_a_tool_can_send_its_own_progress():
    assert list(build().stream(START, stream_mode="custom")) == ["Asking the kitchen…", "The kitchen has your order."]


def test_astream_sends_the_same_things():
    async def collect():
        return [data async for data in build().astream(START, stream_mode="custom")]

    assert asyncio.run(collect()) == ["Asking the kitchen…", "The kitchen has your order."]
