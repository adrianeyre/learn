"""Errors that help: every error is a Problem Details object (RFC 9457), sent as application/problem+json.

type      a URL naming the kind of problem, the same every time it happens
title     a short, human summary of that kind of problem
status    the HTTP status code, repeated for convenience
detail    what went wrong this time, and what to do about it
instance  the URL of the request that went wrong
"""

from http import HTTPStatus

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

PROBLEMS = "https://cafe.example/problems/"


class Problem(Exception):
    def __init__(self, status: int, kind: str, title: str, detail: str, **extra):
        self.status, self.kind, self.title, self.detail, self.extra = status, kind, title, detail, extra


def problem_response(request: Request, status: int, type_: str, title: str, detail: str, **extra) -> JSONResponse:
    body = {"type": type_, "title": title, "status": status, "detail": detail, "instance": request.url.path, **extra}
    return JSONResponse(body, status_code=status, media_type="application/problem+json")


def where(loc) -> dict:
    """Where the error is. In the body: ("body", "lines", 0, "quantity") → a JSON Pointer, "#/lines/0/quantity".
    Anywhere else, such as the query string: ("query", "limit") → the parameter's name, "limit"."""
    if loc[0] == "body":
        return {"pointer": "#/" + "/".join(str(part) for part in loc[1:])}
    return {"parameter": str(loc[-1])}


def add_problem_handlers(app: FastAPI) -> None:
    @app.exception_handler(Problem)
    def on_problem(request: Request, exc: Problem):
        return problem_response(request, exc.status, PROBLEMS + exc.kind, exc.title, exc.detail, **exc.extra)

    @app.exception_handler(RequestValidationError)
    def on_invalid_request(request: Request, exc: RequestValidationError):
        errors = [{**where(e["loc"]), "detail": e["msg"]} for e in exc.errors()]
        count = f"{len(errors)} field{'s have' if len(errors) > 1 else ' has'} a problem"
        return problem_response(
            request,
            422,
            PROBLEMS + "invalid-request",
            "Your request isn't valid",
            f"{count}. See errors for each one.",
            errors=errors,
        )

    @app.exception_handler(HTTPException)
    def on_http_error(request: Request, exc: HTTPException):
        # Anything else, such as a URL that doesn't exist. "about:blank" means "just the status code".
        # Keep any headers the error came with, such as Allow on a 405 Method Not Allowed.
        response = problem_response(
            request, exc.status_code, "about:blank", HTTPStatus(exc.status_code).phrase, str(exc.detail)
        )
        response.headers.update(exc.headers or {})
        return response
