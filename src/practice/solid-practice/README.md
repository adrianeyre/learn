# SOLID practice repository

The SOLID Principles Course's Lessons use a small **Practice Repository**: the Learn Café ordering system in
Python 3 (menu, orders, pricing, receipts, payment and the kitchen) with a `pytest` suite (PRD §10.7). It starts
tangled on purpose, and each Lesson refactors it one principle at a time.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/solid-practice/setup.sh            # creates ./learn-solid-practice
bash learn/src/practice/solid-practice/setup.sh --force    # start again from scratch
cd learn-solid-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt               # pytest, with every version pinned
python -m pytest
```

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer and Python 3.12 or newer, and never changes
your global Git settings. Every commit has a fixed author and date, so commit ids are the same on every computer and
Lessons can quote them. The code is plain Python: the standard library plus `pytest`, nothing else.

| Branch or tag                                       | Used for                                                              |
| --------------------------------------------------- | --------------------------------------------------------------------- |
| `lesson-1-start` … `lesson-8-start`                 | Where each Lesson starts, so you can take them in any order           |
| `lesson-2-done` … `lesson-7-done`                   | How each refactoring Lesson ends                                      |
| `main`                                              | The café after every refactoring (the same commit as `lesson-7-done`) |
| `receipt-change-tangled`, `receipt-change-split`    | The same receipt change before and after Single Responsibility        |
| `student-discount-before`, `student-discount-after` | The same new discount before and after Open/Closed                    |
| `loyalty-card`                                      | A new discount added to the finished café (Refactoring with SOLID)    |
| `over-engineered-sign`                              | The café window sign with far too many layers (When Not to Use SOLID) |

Start a Lesson with, for example, `git switch --create lesson-3 lesson-3-start`.

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it: `01-tangled`
is the whole starting code, and every later folder holds only the files that change (plus `_remove.txt`, listing any
files to delete). The `branch-*` folders are the side branches. [`test.sh`](test.sh) checks every exercise the Lessons
rely on; CI runs it on Linux and macOS. The Terminal Labs in the Course show output from this repository, so if you
change a snapshot, run the Labs' commands again and update their output.
