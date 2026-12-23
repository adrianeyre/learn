# 24. LangGraph taught with the Practice Model, through a chat-model adapter

Date: 2026-12-23

## Status

Accepted. Applies to the LangGraph Course in Technology (PRD §10.55). Builds on
[ADR 0023](0023-ai-courses-taught-with-a-deterministic-practice-model.md) (the Practice Model),
[ADR 0020](0020-third-party-libraries-in-practice-repositories.md) (libraries in Practice Repositories) and
[ADR 0015](0015-terminal-labs-and-3d-clips.md) (Terminal Labs show what the real tool prints).

## Context

LangGraph is a widely used Python library for building agents as graphs, with saved state. Learners who finish AI
Agents & Tool Use have written an agent loop by hand, and many go on to use a library like this at work.

ADR 0023 says "**Vendors are named, never taught**". That rule is about the four AI Courses in Development
Fundamentals, which teach ideas that apply whatever tools a team uses. Technology is where Learn teaches named tools,
such as Docker, Terraform and the AWS CDK. So a Course about LangGraph belongs there, and ADR 0023's rule still holds
for the other four.

Teaching it raises these problems:

1. **Its examples nearly all need a hosted model**, with an account, an API key and a payment card. Learn's hands-on
   work is free (PRD §5.3).
2. **Its output isn't repeatable.** A real model answers differently each time, and LangGraph gives messages,
   checkpoints and interrupts long random ids. A Terminal Lab must show exactly what the Learner will see.
3. **Parts of its toolset lead to a paid, hosted product**, LangSmith: tracing, the Studio web page, and hosting.
4. **The local server is large**, and its command-line tool reports how it is used unless told not to.

## Decision

- **LangGraph is taught in Technology, as a named tool**, in Python only. The Course links to AI Agents & Tool Use for
  the ideas and doesn't teach them again.
- **Every Lesson uses the Practice Model, through an adapter.** `cafe/chat_model.py` in `learn-langgraph-practice` is
  a small `BaseChatModel` with tool calls, usage and streaming, so LangGraph and LangChain see a normal chat model.
  The adapter is outside `practice_model/`, which stays an unchanged copy of How LLMs Work's.
- **No required step uses an AI provider, an account or an API key.** A real model is an optional extra, described
  only in the Practice Repository's README. LangSmith and Studio are short optional notes, and no Lab, Challenge or
  Question depends on them.
- **Output is repeatable.** The café's commands print friendly labels, such as "checkpoint 3", never raw message,
  checkpoint or interrupt ids. Work done in parallel is sorted before it is printed. Failures are scripted.
- **Every version is pinned**, including the packages these libraries pull in.
- **The LangGraph CLI and its local server are a separate install** (`requirements-server.txt`), for Lessons 15 and 16
  only, so the first fourteen Lessons need about 85 MB rather than about 265 MB.
- **The CLI's usage analytics are turned off** with `LANGGRAPH_CLI_NO_ANALYTICS=1`, in the Labs and in CI, and Lesson
  15 says why. `langgraph dev` also asks PyPI for a newer version when it starts. CI turns that off with
  `LANGGRAPH_NO_VERSION_CHECK=true`, which isn't in the public documentation, and Lesson 15 tells Learners about it.
- **CI replays every Terminal Lab**, with no AI keys set. It fails if an output differs, if a prompt has no authored
  answer, or if a Python program tries to connect to anywhere but the computer it runs on.

### Options turned down

- **A real hosted model.** It costs money, needs an account, and can't give a Lab the same output twice.
- **A local model with Ollama.** It's free, but it's a download of several gigabytes, needs a fairly powerful computer,
  and its answers still change between versions and computers.
- **LangChain's built-in fake chat models.** They return a fixed list of replies in order, whatever is asked. They
  suit a unit test, but a Learner who runs a command twice, or in another order, would get the wrong answer, and
  nothing would say why. The Practice Model answers the prompt it is given, says so when it can't, and is already
  familiar from the other AI Courses.

## Consequences

- Every Learner can take the whole Course free and offline, after one install.
- What Learners write is real LangGraph: only the function that makes the model would change to use a real one.
- The Practice Model can only answer the prompts written for it, so Lessons can't show how well a real model does a
  job. Lesson 14 says so, and links to evals in Building with LLMs.
- LangGraph changes often. A new version means moving the pins, running `test.sh` and putting right any Lab it
  reports.
- LangChain installs LangSmith's client library. It does nothing unless tracing is turned on, and CI's network check
  would catch it if that changed.
