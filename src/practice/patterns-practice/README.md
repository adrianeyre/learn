# Design Patterns practice repository

The Design Patterns Course's Lessons use a small **Practice Repository**: the Learn Café's drinks and order flow in
Python 3, with a `pytest` suite (PRD §10.11). Each Lesson reshapes one part of it with a design pattern while the
tests keep passing: Strategy for discounts, Observer for the "order ready" screens, Decorator for add-ons such as oat
milk and an extra shot, Adapter for a card terminal from another company, Factory for making drinks from their
names, Command for the till's undo button and State for an order's journey from placed to collected.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/patterns-practice/setup.sh            # creates ./learn-patterns-practice
bash learn/src/practice/patterns-practice/setup.sh --force    # start again from scratch
cd learn-patterns-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt                  # pytest, with every version pinned
python -m pytest
python -m cafe                                   # a short shift at the till
```

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer and Python 3.12 or newer, and never changes
your global Git settings. Every commit has a fixed author and date, so commit ids are the same on every computer and
Lessons can quote them. The code is plain Python: the standard library plus `pytest`, nothing else.

| Branch or tag                        | Used for                                                                      |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| `lesson-1-start` … `lesson-10-start` | Where each Lesson starts, so you can take them in any order                   |
| `lesson-2-done` … `lesson-10-done`   | How each Lesson ends                                                          |
| `main`                               | The café after every Lesson (the same commit as `lesson-10-done`)             |
| `student-discount`                   | A new discount added after Strategy, without touching the order (Strategy)    |
| `text-alert`                         | A new "order ready" listener, without touching the kitchen (Observer)         |
| `pattern-overload`                   | Today's special sign, buried in patterns it doesn't need (Choosing a Pattern) |

Start a Lesson with, for example, `git switch --create lesson-3 lesson-3-start`.

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it: `01-start`
is the whole starting code, and every later folder holds only the files that change (plus `_remove.txt`, listing any
files to delete). The `branch-*` folders are the side branches. [`test.sh`](test.sh) checks every exercise the Lessons
rely on; CI runs it on Linux and macOS. The Terminal Labs in the Course show output from this repository, so if you
change a snapshot, run the Labs' commands again and update their output.
