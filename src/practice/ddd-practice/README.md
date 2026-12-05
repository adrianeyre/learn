# DDD practice repository

The Domain-Driven Design Course's Lessons use a small **Practice Repository**: the Learn Café in Python 3, with a
`pytest` suite (PRD §10.12). It starts as one tangled till that does everything, and each Lesson moves it on: the
café's own words, then **Ordering**, **Loyalty** and **Supplies** bounded contexts, value objects and entities, an
Order aggregate, a repository and a domain service, domain events, ports and adapters, an Anti-Corruption Layer
for SupplyCo's clunky "legacy supplier" client, and finally a market tea stall that needs none of it.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/ddd-practice/setup.sh            # creates ./learn-ddd-practice
bash learn/src/practice/ddd-practice/setup.sh --force    # start again from scratch
cd learn-ddd-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt             # pytest, with every version pinned
python -m pytest
python -m cafe order latte croissant --customer C42
```

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer and Python 3.12 or newer, and never changes
your global Git settings. Every commit has a fixed author and date, so commit ids are the same on every computer and
Lessons can quote them. The code is plain Python: the standard library plus `pytest`, nothing else.

| Branch or tag                        | Used for                                                                       |
| ------------------------------------ | ------------------------------------------------------------------------------ |
| `lesson-1-start` … `lesson-10-start` | Where each Lesson starts, so you can take them in any order                    |
| `lesson-2-done` … `lesson-10-done`   | How each Lesson ends                                                           |
| `main`                               | The café after every Lesson (the same commit as `lesson-10-done`)              |
| `lesson-2-glossary`                  | The café's words in `GLOSSARY.md`, with a failing test that the code uses them |
| `lesson-4-red`                       | An Order's total kept in floats, failing a test by a fraction of a penny       |
| `leaky-loyalty`                      | Loyalty reaching into Ordering's menu, caught by the boundary test (Lesson 3)  |
| `json-in-the-domain`                 | The Till writing a file and printing, caught by the hexagon test (Lesson 8)    |

Start a Lesson with, for example, `git switch --create lesson-3 lesson-3-start`.

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it: `01-mud`
is the tangled till, and every later folder holds only the files that change (plus `_remove.txt`, listing any files
to delete). The `branch-*` folders are the side branches. [`test.sh`](test.sh) checks every exercise the Lessons
rely on, including that each red step and side branch fails for the reason its Lesson gives; CI runs it on Linux
and macOS. The Terminal Labs in the Course show output from this repository, so if you change a snapshot, run the
Labs' commands again and update their output.
