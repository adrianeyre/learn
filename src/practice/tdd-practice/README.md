# TDD practice repository

The Test-Driven Development Course's Lessons use a small **Practice Repository**: the Learn Café's loyalty card in
Python 3, with a `pytest` suite (PRD §10.10). It starts nearly empty, and each Lesson test-drives the next part of the
card: stamps, free drinks, redeeming them, the till's devices, stamps that expire, lucky stamps and the till screen.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/tdd-practice/setup.sh            # creates ./learn-tdd-practice
bash learn/src/practice/tdd-practice/setup.sh --force    # start again from scratch
cd learn-tdd-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt             # pytest, with every version pinned
python -m pytest
```

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer and Python 3.12 or newer, and never changes
your global Git settings. Every commit has a fixed author and date, so commit ids are the same on every computer and
Lessons can quote them. The code is plain Python: the standard library plus `pytest`, nothing else. Test doubles use
`unittest.mock` from the standard library.

| Branch or tag                              | Used for                                                                           |
| ------------------------------------------ | ---------------------------------------------------------------------------------- |
| `lesson-1-start` … `lesson-10-start`       | Where each Lesson starts, so you can take them in any order                        |
| `lesson-2-done` … `lesson-10-done`         | How each Lesson ends                                                               |
| `main`                                     | The loyalty card after every Lesson (the same commit as `lesson-10-done`)          |
| `lesson-2-red`, `lesson-2-green`           | One turn of red, green, refactor (Red, Green, Refactor)                            |
| `lesson-3-red`, `lesson-3-right-reason`    | The first test failing for the wrong reason, then the right one                    |
| `lesson-4-fake-it`, `lesson-4-triangulate` | Faking it, then a second example that forces the real rule                         |
| `lesson-8-red`                             | Bug 42 reproduced by a failing test (Test-Driving a Bug Fix)                       |
| `lesson-9-acceptance`, `lesson-9-till`     | An acceptance test, then the till screen built against a mock (Outside-In TDD)     |
| `lesson-10-characterised`                  | Old code pinned down by a characterisation test (When TDD Is Hard)                 |
| `no-tests`, `safety-net`                   | A quick loyalty card without tests, then with them (Why Test First?)               |
| `redeem-bug-before`, `redeem-bug-after`    | The same bug, caught by tests with unhelpful and with clear names                  |
| `real-devices`                             | A test that tries to use the till's real card reader (Test Doubles)                |
| `hardwired-edges`                          | Expiring and lucky stamps using the real clock and `random` (Testing at the Edges) |

Start a Lesson with, for example, `git switch --create lesson-3 lesson-3-start`.

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it: `01-start`
is the nearly empty project, and every later folder holds only the files that change (plus `_remove.txt`, listing any
files to delete). The `branch-*` folders are the side branches. [`test.sh`](test.sh) checks every exercise the Lessons
rely on, including that each red step fails for the reason the Lesson says; CI runs it on Linux and macOS. The
Terminal Labs in the Course show output from this repository, so if you change a snapshot, run the Labs' commands
again and update their output.
