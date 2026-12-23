# LangGraph practice repository

The LangGraph Course's Lessons use this small **Practice Repository** (PRD §10.55): the Learn Café's **"Ask the Café"**
agent, rebuilt in **LangGraph** one Lesson at a time, in Python 3. It checks stock, books tables, takes orders, and
never gives a refund until a person says yes. It talks to the **Practice Model**
([ADR 0023](https://github.com/adrianeyre/learn/blob/main/docs/architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)),
a scripted stand-in for a large language model that is free, works offline and answers the same way every run.

**You don't need an AI provider, an account or an API key for any Lesson.** The network is used once, to install the
packages.

## Set it up

You need Git 2.28 or newer and Python 3.12 or newer.

| macOS                     | Linux (Ubuntu / Debian)                     | Windows                                                                                                                                 |
| ------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `brew install git python` | `sudo apt install git python3 python3-venv` | [Install WSL](https://learn.microsoft.com/windows/wsl/install) with `wsl --install`, then follow the Linux steps in its Ubuntu terminal |

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/langgraph-practice/setup.sh                      # creates ./learn-langgraph-practice
bash learn/src/practice/langgraph-practice/setup.sh --force --lesson 4   # a fresh copy at Lesson 4's starting point
cd learn-langgraph-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m pytest
python -m cafe ask "What's in a flat white?"
```

Every commit has a fixed author and date, so commit ids are the same on every computer, and `setup.sh` never changes
your global Git settings.

Lessons 15 and 16 also use the LangGraph CLI and its local server. They are about three times the size, so they have
their own virtual environment. Python 3.12, 3.13 or 3.14 is best for it: on 3.15, `pip` has to build one of the packages
(`grpcio-tools`), which takes several minutes and needs a C++ compiler.

```sh
python3 -m venv .venv-server
source .venv-server/bin/activate
pip install -r requirements-server.txt
export LANGGRAPH_CLI_NO_ANALYTICS=1      # the CLI reports how it's used unless you set this
```

### If something goes wrong

| You see                                         | Do this                                                                       |
| ----------------------------------------------- | ----------------------------------------------------------------------------- |
| `externally-managed-environment`                | Make and activate the virtual environment first, then run `pip install` again |
| `No module named langgraph`                     | Run `source .venv/bin/activate`: every new terminal needs it                  |
| `ensurepip is not available` (Linux)            | `sudo apt install python3-venv`                                               |
| `Could not find a version` or `Requires-Python` | Check `python --version` says 3.12 or newer                                   |
| `Failed to build` `grpcio-tools` (Lesson 15)    | Use an older Python: `python3.14 -m venv .venv-server`                        |
| Port 2024 is already in use (Lesson 15)         | Another server is running: stop it with `pkill -f "langgraph dev"`            |

## What it uses, and why

- **LangGraph** (`langgraph`), because it's what the Course teaches, with its **SQLite checkpointer**
  (`langgraph-checkpoint-sqlite`), which keeps conversations and memories in a file.
- **LangChain** (`langchain`), for its messages, `@tool` and the ready-made `create_agent` (Lesson 4).
- **The LangGraph CLI** (`langgraph-cli[inmem]`), only for Lessons 15 and 16, in `requirements-server.txt`.
- **pytest**, to run the tests.
- **The Practice Model**, in `practice_model/`, copied unchanged from How LLMs Work's Practice Repository.
  `cafe/chat_model.py` is the adapter that makes it a normal LangChain chat model.

Every version is pinned, including the packages these pull in
([ADR 0020](https://github.com/adrianeyre/learn/blob/main/docs/architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)).
LangChain installs LangSmith's client too. It does nothing unless you turn tracing on, and no Lesson does
([ADR 0024](https://github.com/adrianeyre/learn/blob/main/docs/architectural-decision-record/0024-langgraph-taught-with-the-practice-model.md)).

## Commands

The LangGraph code is in `cafe/`, and each command is a small file in `cafe/commands/` that calls it and prints.
Commands print friendly labels, such as "checkpoint 3", never LangGraph's long random ids, so they print the same
thing every time.

| Command                                                                 | Lesson | What it does                                                          |
| ----------------------------------------------------------------------- | -----: | --------------------------------------------------------------------- |
| `python -m cafe ask "QUESTION"`                                         |      1 | one model call, with no graph                                         |
| `python -m cafe receipt ITEM`                                           |      1 | the smallest graph: two nodes                                         |
| `python -m cafe draw GRAPH`                                             |      1 | prints a graph as a Mermaid diagram                                   |
| `python -m cafe order FOOD DRINK`, `messages`                           |      2 | state, and how reducers join it up                                    |
| `python -m cafe desks "REQUEST"`, `bake HOW_MANY`                       |      3 | branches and loops                                                    |
| `python -m cafe agent "MESSAGE"`                                        |      4 | the agent; `--ready-made` uses `create_agent`, `--count` counts calls |
| `python -m cafe chat THREAD "MESSAGE"`, `state THREAD`                  |      5 | a saved conversation, and what's saved                                |
| `python -m cafe waiting THREAD`, `approve`, `reject`, `till`            |      6 | what a paused conversation waits for, and a person's decision         |
| `python -m cafe takeaway THREAD "MESSAGE"`, `history`, `replay`, `fork` |      7 | time travel                                                           |
| `python -m cafe chat THREAD --customer NAME "MESSAGE"`, `memories NAME` |      8 | memories that last between conversations                              |
| `python -m cafe stream "MESSAGE" --mode MODE`                           |      9 | what each stream mode sends                                           |
| `python -m cafe party PEOPLE ITEM ...`                                  |     10 | checks that run at the same time                                      |
| `python -m cafe desk "JOB"`, `team "MESSAGE"`                           |     11 | a subgraph on its own, and a supervisor with two desks                |
| `python -m cafe kitchen THREAD ITEM --mood MOOD`                        |     12 | a kitchen that goes wrong on purpose                                  |
| `python -m cafe refund CUSTOMER ORDER`, then `--yes` or `--no`          |     13 | the refund flow with the Functional API                               |
| `python -m cafe remote "MESSAGE"`                                       |     15 | the agent on the local server, through the Python SDK                 |
| `python -m cafe threads`                                                |     16 | lists saved conversations, or deletes one                             |
| `python -m cafe reset`                                                  |    any | deletes everything saved in `var/`                                    |

## Every Lesson

Start a Lesson with, for example, `git switch --discard-changes --create lesson-3 lesson-3-start`, or make a fresh
copy with `setup.sh --force --lesson 3`. `main` is the same commit as `lesson-16-done`.
`git checkout lesson-3-done -- cafe/ tests/` brings in a Lesson's finished code.

| Lesson                           | At `lesson-N-start`                                   | At `lesson-N-done`                                                           |
| -------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------- |
| 1 What Is LangGraph?             | the shop, the Practice Model and its adapter          | `receipt.py`: a two-node graph                                               |
| 2 State & Reducers               | an order that loses its first item                    | a reducer, and separate input and output                                     |
| 3 Branching & Loops              | three desks, and a baking loop that can miss its exit | a loop that stops, and a `Command` that checks the stock                     |
| 4 Models, Messages & Tools       | a model with no tools                                 | `tools.py`, the agent loop, and `create_agent`                               |
| 5 Checkpoints & Threads          | conversations kept in memory                          | conversations kept in SQLite                                                 |
| 6 Human Approval                 | refunds go straight through                           | refunds wait for a person (`lesson-6-approval` has a slip that prints twice) |
| 7 Time Travel                    | takeaway orders that read the wrong number            | `time_travel.py`: history, replay and fork                                   |
| 8 Long-Term Memory               | every conversation starts from nothing                | `memories.py`, and a store                                                   |
| 9 Streaming                      | nothing to see until the end                          | `streaming.py`, and progress from the kitchen                                |
| 10 Running Work in Parallel      | two nodes that clash                                  | `Send` for every item (`lesson-10-reducer` fixes only the clash)             |
| 11 Subgraphs & Multi-Agent Teams | one agent with every tool                             | `desk_agents.py` and `team.py`                                               |
| 12 Retries, Timeouts & Recovery  | a kitchen with no safety net                          | retries, a timeout, an error handler and a request id                        |
| 13 The Functional API            | the refund flow as a graph                            | `refund_steps.py`: the same flow as functions                                |
| 14 Testing Graphs                | small refunds skip the approval                       | `test_paths.py`, and every refund waits                                      |
| 15 The CLI & Local Server        | no server                                             | `langgraph.json` and `server.py`                                             |
| 16 Getting Ready for Production  | (the same as Lesson 15's end)                         | old node names kept (`lesson-16-renamed` breaks paused conversations)        |

## Using a real model (optional)

Every Lesson works with the Practice Model. To try your own prompts, point the same code at any OpenAI-compatible
endpoint, such as [Ollama](https://ollama.com) on your own computer:

```sh
export PRACTICE_MODEL_URL=http://localhost:11434/v1
export PRACTICE_MODEL_NAME=llama3.2
export PRACTICE_MODEL_API_KEY=...       # only if the endpoint needs one
```

A hosted model **may cost money**, and a real model's **answers will differ** from the Terminal Labs, and from one run
to the next. `unset PRACTICE_MODEL_URL` switches back.
