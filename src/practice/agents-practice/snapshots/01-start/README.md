# AI Agents & Tool Use practice repository

The AI Agents & Tool Use Course's Lessons use this small **Practice Repository** (PRD §10.54): the Learn Café's
**"Ask the Café"** assistant, turning into an **agent** that checks stock, books tables, takes orders and asks for
refunds, written in Python 3. It talks to the **Practice Model**
([ADR 0023](../../../docs/architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)),
a scripted stand-in for a large language model that is free, works offline and answers the same way every run, and
to a small café **MCP server** built with the official MCP Python SDK.

You don't need an account, an API key or a network connection for any Lesson.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/agents-practice/setup.sh                      # creates ./learn-agents-practice
bash learn/src/practice/agents-practice/setup.sh --force --lesson 4   # a fresh copy at Lesson 4's starting point
cd learn-agents-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt     # the MCP Python SDK and pytest, every version pinned
python -m pytest
python -m cafe agent "Is there any lemon cake left?"
```

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer and Python 3.12 or newer, and never changes
your global Git settings. Every commit has a fixed author and date, so commit ids are the same on every computer.

## What it uses, and why

- **The standard library** for the café, the agent loop and the Practice Model (in `practice_model/`, copied
  unchanged into each AI Course's Practice Repository; see its README).
- **The official MCP Python SDK** (`mcp`), because Lesson 4 teaches the Model Context Protocol and real teams use the
  SDK rather than writing the protocol by hand
  ([ADR 0020](../../../docs/architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)).
  It brings Pydantic, AnyIO and a few more with it; all are pinned in `requirements.txt`.
- **pytest** to run the tests.

The café's MCP server talks over **stdio**: the agent starts it as a child process and they swap messages through
its input and output. It never opens a network port. The customer review with a hidden instruction in it (Lesson 8)
is in `cafe/shop.py`, and only ever reaches your own agent, on your own computer.

## Using a real model (optional)

Every Lesson works with the Practice Model. To try your own prompts against a real model, point the same code at
any OpenAI-compatible endpoint, such as [Ollama](https://ollama.com) running on your computer:

```sh
export PRACTICE_MODEL_URL=http://localhost:11434/v1
export PRACTICE_MODEL_NAME=llama3.2
export PRACTICE_MODEL_KEY=...       # only if the endpoint needs one
```

A hosted model may cost money, and a real model's answers, tokens and timings will differ from the Terminal Labs.
`unset PRACTICE_MODEL_URL` switches back.

## Commands

| Command                                   | What it does                                                                   |
| ----------------------------------------- | ------------------------------------------------------------------------------ |
| `python -m cafe ask "QUESTION"`           | one model call, no tools: the assistant before it became an agent              |
| `python -m cafe note ITEM`                | a fixed workflow: code checks the stock, then the model writes a counter note  |
| `python -m cafe agent "GOAL"`             | the agent: a model, tools and a loop, printing each step                       |
| `python -m cafe tools`                    | the agent's tools, with their inputs and descriptions                          |
| `python -m cafe chat CUSTOMER FILE`       | replays a conversation from a file, one message per line (Lesson 6)            |
| `python -m cafe mcp tools`                | lists the café MCP server's tools; also `resources`, `prompts`, `read`, `call` |
| `python -m cafe approvals`, `approve A-1` | actions waiting for a person, and approving (or `--reject`ing) one (Lesson 7)  |
| `python -m cafe trace`                    | the last agent run, step by step, with tokens, cost and timing (Lesson 9)      |
| `python -m cafe eval`                     | checks agent runs against the café's eval cases (Lesson 9)                     |
| `python -m cafe reorder`                  | reorders low stock with plain code, and no model at all (Lesson 10)            |

`agent` takes `--max-steps N` (from Lesson 2), `--flaky TOOL` (Lesson 3: that tool's first call times out),
`--mcp` (Lesson 4), `--plan` (Lesson 5), `--max-spend PENCE` and `--max-seconds S` (Lesson 7), `--role customer|staff`
(Lesson 8), and `--temperature T --seed N` (Lesson 10).

## Every Lesson

Start a Lesson with, for example, `git switch --create lesson-3 lesson-3-start`, or make a fresh copy with
`setup.sh --force --lesson 3`. `main` is the same commit as `lesson-10-done`. Each Lesson's new tests are in its
`lesson-N-done`: `git checkout lesson-3-done -- tests/` brings them in to work against, and
`git checkout lesson-3-done -- cafe/` brings in the finished code.

| Lesson                             | At `lesson-N-start`                                                          | At `lesson-N-done`                                                                            |
| ---------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 1 What Makes an Agent?             | `ask` (one call), `note` (a fixed workflow) and `agent` (a loop)             | (Lesson 1 explores: it ends where it starts)                                                  |
| 2 The Agent Loop                   | `while True`: a goal it can't reach runs until the context window is full    | a step limit (6) and clear stop conditions                                                    |
| 3 Designing Good Tools             | tools called `stock`, `tables` and `order`, with errors like `invalid input` | clear names, descriptions and inputs, errors that say how to recover, a `request_id`          |
| 4 The Model Context Protocol (MCP) | tools only inside the agent                                                  | `cafe/mcp_server.py`: tools, resources and a prompt over stdio; `--mcp`                       |
| 5 Planning & Breaking Down Tasks   | the party order is acted on step by step, and left half done                 | `cafe/planner.py`: plan first, check each step, re-plan when lemon cake runs short            |
| 6 Memory & State                   | a long conversation overflows the context window on turn 7                   | `cafe/memory.py`: summaries, working state, long-term memory that refuses card numbers        |
| 7 Guardrails & Human Approval      | refunds go straight through                                                  | `cafe/guardrails.py`: input and output checks, approval for refunds, spend and time limits    |
| 8 Prompt Injection & Permissions   | a scone review asks for a £48 refund, and the agent asks for it              | least-privilege roles, review text marked as untrusted, approval after untrusted text         |
| 9 Tracing & Debugging Agents       | short tool descriptions, and answer-only checks that all pass                | `cafe/tracing.py` and `python -m cafe trace`; evals that check whole runs; clear descriptions |
| 10 When Not to Use an Agent        | the agent reorders stock in 5 model calls, and sometimes misses an item      | `python -m cafe reorder`: plain code, no model, the same every time                           |
