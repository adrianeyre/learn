# Software Architecture Styles practice repository

The Software Architecture Styles Course's Lessons use a small **Practice Repository**: one Learn Café ordering app in
Python 3, served over HTTP on your own computer (PRD §10.40). It starts as one tangled file that does everything, and
each Lesson moves it on: its main parts written down, a quality-attribute trade-off measured, four layers, a
monolith that serves every route, a **modular monolith** whose boundaries are checked by `import-linter`, Loyalty
split out into a service of its own behind a router, timeouts and retries between services, Loyalty given a database
of its own, a new Stock service taking over one route with a **strangler fig**, and finally Architecture Decision
Records and C4 diagrams in `docs/`.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/architecture-practice/setup.sh            # creates ./learn-architecture-practice
bash learn/src/practice/architecture-practice/setup.sh --force    # start again from scratch
cd learn-architecture-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt                      # pytest and import-linter, with every version pinned
python -m pytest
python -m cafe up                                    # Ctrl+C stops it
curl http://127.0.0.1:8000/menu                      # in a second terminal
```

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer, Python 3.12 or newer and `curl`, and never
changes your global Git settings. Every commit has a fixed author and date, so commit ids are the same on every
computer and Lessons can quote them.

The café is plain Python: the standard library's `http.server`, `sqlite3` and `urllib`, with no web framework and
no Docker. Its services are ordinary Python processes that `python -m cafe up` starts on ports 8000 to 8003, and
they only ever listen on your own computer (`127.0.0.1`). Two pinned developer tools come with it
([ADR 0020](../../../docs/architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)):
`pytest` runs the tests, and `import-linter` (from Lesson 5) checks that the modules only use each other's public
interfaces.

| Branch or tag                        | Used for                                                                              |
| ------------------------------------ | ------------------------------------------------------------------------------------- |
| `lesson-1-start` … `lesson-10-start` | Where each Lesson starts, so you can take them in any order                           |
| `lesson-1-done` … `lesson-10-done`   | How each Lesson ends                                                                  |
| `main`                               | The café after every Lesson (the same commit as `lesson-10-done`)                     |
| `lesson-5-modules`                   | Ordering, Loyalty and Supplies modules, before their contracts are added              |
| `lesson-9-shadow`                    | The new Stock service running alongside Supplies, before it takes over                |
| `oat-milk`                           | One small feature that needs a change in every layer (Lesson 3)                       |
| `forbidden-import`                   | Ordering reaching into Loyalty's insides: tests pass, `lint-imports` fails (Lesson 5) |
| `rename-kind`                        | Ordering renaming a column that Loyalty secretly reads (Lesson 8)                     |

Start a Lesson with, for example, `git switch --create lesson-3 lesson-3-start`.

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it:
`01-tangled` is the first app, and every later folder holds only the files that change (plus `_remove.txt`, listing
any files to delete). The `branch-*` folders are the side branches. [`test.sh`](test.sh) checks every exercise the
Lessons rely on, including starting the café's processes and calling them with `curl`, and that each side branch
fails for the reason its Lesson gives; CI runs it on Linux and macOS. The Terminal Labs in the Course show output
from this repository, so if you change a snapshot, run the Labs' commands again and update their output.
