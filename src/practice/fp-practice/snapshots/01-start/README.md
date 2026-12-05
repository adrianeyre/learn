# Learn Café daily sales report

A tiny practice repository for the Learn Functional Programming Concepts Course. At the end of each day the café
runs `python -m cafe`, which reads the day's receipts from `data/sales.csv` and prints what sold and what it took.
It works, but it is written in an imperative style on purpose: it changes shared lists and dictionaries in place,
reads files in the middle of its sums, writes a log file and prints as it goes, so it is hard to test. Each Lesson
reshapes it a little, until it is a pure functional core with a thin layer of input and output around it. Try
anything: you can always build it again by running the setup script with --force.

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt     # pytest and hypothesis, every version pinned; the café needs only Python
python -m pytest -q
python -m cafe
```

| File                   | What it is                                                        |
| ---------------------- | ----------------------------------------------------------------- |
| `cafe/report.py`       | the daily sales report                                            |
| `cafe/menu.py`         | the price list, from `data/prices.csv`                            |
| `cafe/pricing.py`      | from Lesson 2: what a line of a receipt costs                     |
| `cafe/sales.py`        | from Lesson 3: a `Sale` (one line of a receipt), and reading them |
| `cafe/shell.py`        | from Lesson 10: every file, print and clock, around the pure core |
| `cafe/__main__.py`     | `python -m cafe [SALES_FILE]`, which prints the report            |
| `data/sales.csv`       | one day's receipts: a line for each item on each receipt          |
| `data/prices.csv`      | what each item costs, in pence                                    |
| `tools/make_sales.py`  | for Lesson 9: `python tools/make_sales.py 200000 > big-sales.csv` |
| `tools/peak_memory.py` | for Lesson 9: `python tools/peak_memory.py big-sales.csv`         |
| `tests/`               | the tests                                                         |

The report adds a line to `audit.log` for every line it prices, so that file appears the first time you run it.

Each Lesson starts from a tag, so you can take the Lessons in any order:

```sh
git switch --create lesson-2 lesson-2-start
```
