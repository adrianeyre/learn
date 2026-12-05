"""The RPC style: one URL, POST /rpc, and the body names the procedure to call, in JSON-RPC 2.0
(https://www.jsonrpc.org/specification). It's the same café underneath; only the shape of the conversation
changes. The answer is always 200 OK, and a failure is described inside the body."""

from fastapi import APIRouter, Body, Response
from pydantic import ValidationError

from cafe import v1, v2
from cafe.models import NewOrder
from cafe.problems import Problem

router = APIRouter(tags=["rpc"])


def place_order(params: dict):
    order = v1.place_order(NewOrder(**params), Response(), None)
    return v2.to_v2(order).model_dump(mode="json")


def get_menu(params: dict):
    return v1.list_menu().model_dump(mode="json")


PROCEDURES = {"placeOrder": place_order, "getMenu": get_menu}


@router.post("/rpc")
def call(request: dict = Body(examples=[{"jsonrpc": "2.0", "method": "getMenu", "id": 1}])):
    reply = {"jsonrpc": "2.0", "id": request.get("id")}
    procedure = PROCEDURES.get(request.get("method"))
    if procedure is None:
        return reply | {"error": {"code": -32601, "message": f"There's no method called {request.get('method')!r}"}}
    try:
        return reply | {"result": procedure(request.get("params", {}))}
    except ValidationError as error:
        return reply | {"error": {"code": -32602, "message": "Invalid params", "data": error.errors(include_url=False)}}
    except Problem as problem:
        return reply | {"error": {"code": problem.status, "message": problem.detail}}
