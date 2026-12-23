# 20. Third-party libraries in Practice Repositories only when the Course teaches them

Date: 2026-12-03

## Status

Accepted. Applies to every Practice Repository (PRD §10.1). Until now each one has used the Python standard library
plus a pinned `pytest`; this records that rule and the one exception it needs. Updated 2026-12-23 to allow LangGraph
and the packages its Course teaches.

## Context

The Practice Repositories so far (SOLID, Event-Driven Architecture, Test-Driven Development, Design Patterns and
Domain-Driven Design) are plain Python: the standard library, with `pytest` to run the tests. That keeps them small,
quick to install and easy to read, and it means a Learner never has to learn a framework on the side to follow a
Lesson about design.

The next Development Fundamentals Courses are different. **API Design** is about HTTP APIs, and its Lessons on
request and response shapes, versioning and contracts rely on an OpenAPI document. Writing an HTTP server, request
validation and an OpenAPI generator by hand in the standard library would bury the Lesson in plumbing that real teams
never write. **Secure Coding** reuses the same café API, and **Observability** teaches OpenTelemetry, whose whole
point is a shared SDK. Some Courses also teach a developer tool by name, such as `pip-audit` in Secure Coding.

## Decision

- **A third-party library is allowed in a Practice Repository when it is what the Course teaches**, or what the
  Course's hands-on work can't sensibly do without:
  - **FastAPI** (with the packages it needs, such as Pydantic, an ASGI server and its test client's HTTP library) in
    API Design and Secure Coding;
  - the **OpenTelemetry SDK** in Observability;
  - the official **MCP Python SDK** (the Model Context Protocol's `mcp` package, with the packages it needs) in AI
    Agents & Tool Use, whose Lesson on the Model Context Protocol runs a real café MCP server and client. The other AI
    Courses use the standard-library Practice Model
    ([ADR 0023](0023-ai-courses-taught-with-a-deterministic-practice-model.md)) and no model SDK;
  - **LangGraph**, its **SQLite checkpointer** (`langgraph-checkpoint-sqlite`), **LangChain** (for its messages, tools
    and ready-made agent) and the **LangGraph CLI** with its local server (`langgraph-cli[inmem]`, in a requirements
    file of its own), with the packages they need, in LangGraph's Practice Repository only
    ([ADR 0024](0024-langgraph-taught-with-the-practice-model.md)). It still uses the Practice Model and no model SDK.
- **Pinned developer tools are always allowed**: `pytest`, `ruff`, `mypy`, `hypothesis`, `pip-audit` and
  `import-linter`, and for Bash, `shellcheck` and `bats-core` (pinned in the Bash Scripting repository's
  `tools/install.sh`, with checksums, as there is no `requirements.txt`).
- **Everything else stays standard library only.** A Lesson that wants another library needs a new ADR, or a change
  to this one.
- Every version is pinned in the repository's `requirements.txt`, including the libraries they pull in, so every
  Learner installs exactly what the Terminal Labs were recorded against (ADR 0013 still applies: pins move to the
  latest stable versions when the content is re-verified).
- The Practice Repository's README says which libraries it uses and why.

## Consequences

- API Design and Secure Coding can teach real HTTP APIs, with real validation errors and a real `/openapi.json`,
  instead of a toy server.
- Installing a Practice Repository takes a little longer and downloads more, and its pins need updating when the
  libraries release new versions; CI catches a pin that stops working.
- A framework brings its own words (such as FastAPI's "path operation"). Lessons name them briefly but teach the
  design idea, so what a Learner learns still applies in any language or framework.
- Courses that don't need a library keep the simpler, standard-library-only setup.
