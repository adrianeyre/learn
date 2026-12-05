# API Design practice repository

The API Design Course's Lessons use a small **Practice Repository**: the Learn Café's ordering API in Python 3,
built with [FastAPI](https://fastapi.tiangolo.com/), with a `pytest` suite (PRD §10.24). It starts as a first draft
written in a hurry, with verbs in its URLs, `200 OK` for everything and prices in floats. Each Lesson moves it on:
resource URLs, the right methods and status codes, consistent request and response shapes, Problem Details errors,
cursor pagination, safe retries with an `Idempotency-Key`, `/v1` and `/v2` side by side, a contract test against the
published OpenAPI document, and finally the same order in the RPC and event styles.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/api-practice/setup.sh            # creates ./learn-api-practice
bash learn/src/practice/api-practice/setup.sh --force    # start again from scratch
cd learn-api-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt             # FastAPI, uvicorn, httpx2 and pytest, with every version pinned
python -m pytest
python -m cafe serve                        # http://127.0.0.1:8000 (Ctrl+C stops it)
```

Then, in a second terminal, try `curl http://127.0.0.1:8000/v2/menu`, or open http://127.0.0.1:8000/docs in a
browser to see the API's documentation, which FastAPI makes from the code.

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer, Python 3.12 or newer and `curl`, and never
changes your global Git settings. The café only listens on `127.0.0.1`, so nothing else on your network can reach
it. Every commit has a fixed author and date, so commit ids are the same on every computer and Lessons can quote
them.

The code uses the standard library plus **FastAPI**, which the Course is about: it checks requests, writes the
OpenAPI document and runs the test client ([ADR 0020](../../../docs/architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)).
`uvicorn` serves it, `httpx2` drives its test client, and `pytest` runs the tests. Everything is in memory, so
stopping the server puts the café back as it was.

| Branch or tag                        | Used for                                                                |
| ------------------------------------ | ----------------------------------------------------------------------- |
| `lesson-1-start` … `lesson-10-start` | Where each Lesson starts, so you can take them in any order             |
| `lesson-2-done` … `lesson-10-done`   | How each Lesson ends                                                    |
| `main`                               | The café's API after every Lesson (the same commit as `lesson-10-done`) |
| `lesson-7-red`                       | A test that a retried order is made only once, failing before the fix   |
| `breaking-change`                    | Money amounts sent as numbers, caught by the contract test (Lesson 9)   |

Start a Lesson with, for example, `git switch --create lesson-3 lesson-3-start`.

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it: `01-start`
is the first draft, and every later folder holds only the files that change (plus `_remove.txt`, listing any files
to delete). The `branch-*` folder is the side branch. [`test.sh`](test.sh) checks every exercise the Lessons rely
on: it serves the café at each Lesson's end and checks the `curl` answers, and checks the red step and side branch
fail for the reason their Lesson gives. CI runs it on Linux and macOS. The Terminal Labs in the Course show output
from this repository, so if you change a snapshot, run the Labs' commands again and update their output.
`snapshots/10-contract/contract/openapi.json` is exactly what `python -m cafe openapi` prints, so Prettier leaves it
alone.
