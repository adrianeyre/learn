"""Every error is a Problem Details object (RFC 9457), sent as application/problem+json, as in the API Design
Course: a type, a title, the status code, a detail saying what went wrong, and the instance (the URL asked for)."""

from http import HTTPStatus

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

PROBLEMS = "https://cafe.example/problems/"


class Problem(Exception):
    def __init__(self, status: int, kind: str, title: str, detail: str, headers: dict | None = None, **extra):
        self.status, self.kind, self.title, self.detail, self.headers, self.extra = (
            status,
            kind,
            title,
            detail,
            headers,
            extra,
        )


def problem_response(
    request: Request, status: int, type_: str, title: str, detail: str, headers: dict | None = None, **extra
) -> JSONResponse:
    body = {"type": type_, "title": title, "status": status, "detail": detail, "instance": request.url.path, **extra}
    return JSONResponse(body, status_code=status, media_type="application/problem+json", headers=headers)


def where(loc) -> dict:
    """Where the error is: a JSON Pointer such as "#/lines/0/quantity" in the body, or the parameter's name."""
    if loc[0] == "body":
        return {"pointer": "#/" + "/".join(str(part) for part in loc[1:])}
    return {"parameter": str(loc[-1])}


def add_problem_handlers(app: FastAPI) -> None:
    @app.exception_handler(Problem)
    def on_problem(request: Request, exc: Problem):
        return problem_response(
            request, exc.status, PROBLEMS + exc.kind, exc.title, exc.detail, exc.headers, **exc.extra
        )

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
        # Anything else, such as a URL that doesn't exist. Keep any headers the error came with, such as Allow on a
        # 405 Method Not Allowed.
        return problem_response(
            request, exc.status_code, "about:blank", HTTPStatus(exc.status_code).phrase, str(exc.detail), exc.headers
        )
