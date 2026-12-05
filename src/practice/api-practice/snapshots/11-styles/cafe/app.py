"""The café's ordering API, in two versions side by side: /v1 (deprecated) and /v2, plus the same café in the RPC
style at /rpc (see cafe/rpc.py), and an event for every order placed (see cafe/events.py). Old clients that still call
the unversioned URLs from before (such as /orders) are sent on to /v1 with a permanent redirect."""

from fastapi import FastAPI, Request
from fastapi.responses import RedirectResponse

from cafe import rpc, v1, v2
from cafe.problems import add_problem_handlers

app = FastAPI(title="Learn Café API")
add_problem_handlers(app)
app.include_router(v1.router)
app.include_router(v2.router)
app.include_router(rpc.router)


def redirect_to_v1(request: Request):
    query = f"?{request.url.query}" if request.url.query else ""
    # 308 Permanent Redirect: "this has moved for good; send the same request, with the same method, there".
    return RedirectResponse(f"/v1{request.url.path}{query}", status_code=308)


# The URLs from before versioning: /menu, /orders and /customers, and everything under them.
for old in ("/menu", "/orders", "/customers"):
    for path in (old, old + "/{rest:path}"):
        app.add_api_route(
            path, redirect_to_v1, methods=["GET", "POST", "PUT", "PATCH", "DELETE"], include_in_schema=False
        )
