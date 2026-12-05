# Functional Programming Concepts practice repository

The Functional Programming Concepts Course's Lessons use a small **Practice Repository**: the Learn Café's daily
sales report in plain Python 3 (PRD §10.34). `python -m cafe` reads a day's receipts from `data/sales.csv` and prints
what sold and what it took. At the start it is written in an imperative style on purpose: module-level totals that
every function changes, a default list shared between calls, a list sorted in place under the caller's feet, a
pricing function that reads a file, writes a log and works out money with floats, and a report that prints as it
goes and reads the clock. Each Lesson reshapes it, until it is a pure **functional core** with a thin **imperative
shell** around it. The report it prints stays the same throughout, apart from one bug that Lesson 3 fixes.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/fp-practice/setup.sh            # creates ./learn-fp-practice
bash learn/src/practice/fp-practice/setup.sh --force    # start again from scratch
cd learn-fp-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt            # pytest and hypothesis, with every version pinned
python -m pytest -q
python -m cafe
git switch --create lesson-1 lesson-1-start
```

## Setting it up on your computer

You need **Git 2.28 or newer** and **Python 3.12 or newer**. The script never changes your global Git settings.

- **macOS**: install the Xcode Command Line Tools (`xcode-select --install`) for Git, and Python from
  [python.org](https://www.python.org/downloads/) or Homebrew (`brew install python`). Run the commands above in
  Terminal.
- **Linux**: install Git and Python with your package manager, for example `sudo apt install git python3 python3-venv`
  on Ubuntu or Debian. Run the commands above in your terminal.
- **Windows**: use WSL (the Windows Subsystem for Linux). In PowerShell run `wsl --install`, restart, open
  **Ubuntu** from the Start menu, then install Git and Python with `sudo apt install git python3 python3-venv` and run
  the commands above inside Ubuntu. Keep the repository in your Linux home folder (`~`), not under `/mnt/c`.

In a new terminal, `cd learn-fp-practice` and `source .venv/bin/activate` again before running `python`.

The café uses only the standard library. `pytest` (runs the tests) and `hypothesis` (makes up test cases, from
Lesson 2) are pinned developer tools (PRD §10.1, ADR 0020): `requirements.txt` pins `pytest==9.2.0`,
`hypothesis==6.170.27` and everything they need. Every commit has a fixed author and date, so commit ids are the
same on every computer and Lessons can quote them.

## Tags

Each `lesson-N-start` is the same commit as `lesson-(N-1)-done`, and `main` is the same commit as `lesson-10-done`.
Start a Lesson with, for example, `git switch --create lesson-3 lesson-3-start`. `lesson-2-property` is the only tag
that isn't a Lesson's start or end, and the only one where a test fails.

| Lesson                               | Commit    | At `lesson-N-start`                                                                                                                                                                                 | At `lesson-N-done`                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------ | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1 What Is Functional Programming?    | `8c51d3c` | `7db6725`: the imperative report, 6 tests passing. `cafe/report.py` has module-level `sold`, `takings` and `grand_total`; `price_line` reads `data/prices.csv`, changes them and writes `audit.log` | adds `NOTES.md`: everything the report does besides returning an answer, and the Lesson that deals with it. No code changes                                                                                                                                                                                                                                  |
| 2 Pure Functions                     | `34706de` | `price_line(item, quantity, discount)` has three side effects and a hidden input; discounts use `round(cost * 0.75)`; the tests must call `reset_the_day()`                                         | `cafe/pricing.py`: pure `line_price(unit_price, quantity, discount)` in whole pence; `record_sale` in `report.py` keeps the totals and log; prices read once; `tests/test_pricing.py` with 3 `hypothesis` properties, and `tests/conftest.py` so `hypothesis` tries the same examples everywhere; 9 tests. **`lesson-2-property`** (`22c99c1`) is in between |
| 3 Immutability                       | `a5215fa` | `load_sales(path, sales=[])` (mutable default); it changes each row dict in place; `biggest_order` calls `sales.sort(...)`, so the report says the first sale was at 09:26 (it was 07:32)           | `cafe/sales.py`: `@dataclass(frozen=True) class Sale`, `tidy(sale)` uses `dataclasses.replace`, `load_sales(path)` returns a tuple; `biggest_order` uses `sorted`; first sale 07:32; `tests/test_sales.py`; 13 tests                                                                                                                                         |
| 4 Functions as Values                | `0a12247` | `line_price` is an `if`/`elif` chain on `discount == "STAFF"`, `"STUDENT"`, `"TWOFORONE"`; `best_seller()` loops to find the biggest; a `lambda` in `biggest_order`                                 | `no_discount`, `staff_discount`, `student_discount`, `two_for_one`, and `DISCOUNTS = {code: function}`; `line_price` looks the function up (unknown codes pay full price); `best_seller` is `max(sold, key=sold.get)`; 15 tests                                                                                                                              |
| 5 Higher-Order Functions             | `e883691` | module-level `sold`, `takings`, `grand_total` changed by `record_sale`; `discounted = discounted + 1` in a loop; a second run in one Python session prints twice the takings                        | no module-level totals: `costs = tuple(map(lambda sale: sale_price(prices, sale), sales))`, `total_by_item` with `functools.reduce` and `add_to` (a new dict each time), `reduce(add, costs, 0)`, `filter` for discounted lines; `write_audit`; 17 tests                                                                                                     |
| 6 Comprehensions & Generators        | `0d48ef3` | `item_lines` and the receipts list built with `.append` in loops; `load_sales` builds a list, then a tuple                                                                                          | a list comprehension in `item_lines`, a set comprehension for receipts; `read_sales(path)` is a generator (`yield`), and `load_sales` is `tuple(read_sales(path))`; 19 tests                                                                                                                                                                                 |
| 7 Closures & Partial Application     | `696cda5` | `staff_discount` and `student_discount` are near-copies with 25 and 10 written in; `map(lambda sale: sale_price(prices, sale), sales)`                                                              | `take_percent_off(percent, unit_price, quantity)`, `percent_off(percent)` (a closure), `"STAFF": percent_off(25)`, `"STUDENT": partial(take_percent_off, 10)`; `map(partial(sale_price, prices), sales)`; 22 tests                                                                                                                                           |
| 8 Composition & Pipelines            | `d0eb2a8` | `daily_report` is 22 lines: prices, loads, totals, counts and prints, all in one function                                                                                                           | `pipe(value, *steps)`, `compose(*steps)`, `price_all`, a frozen `Summary`, `summarise`, `format_report`, `report_lines = compose(summarise, format_report)`; `daily_report` is 8 lines; 27 tests                                                                                                                                                             |
| 9 Lazy Evaluation with itertools     | `e5251fa` | `load_sales` holds every sale in a tuple, and `summarise` walks it several times: 200,000 lines need about 79 MB                                                                                    | `read_sales(*paths)` chains files with `itertools.chain`; `price_all` is a generator; `summarise` folds receipts from `itertools.groupby` with `reduce`, one pass; about 1 MB for any size of file; `python -m cafe FILE...`; 28 tests                                                                                                                       |
| 10 Functional Core, Imperative Shell | `cf7b386` | `report.py` still opens files, prints and calls `datetime.now()`; `menu.load_prices` reads a file; the report's tests capture printed output                                                        | `cafe/shell.py` does every read, write, print and clock call; `report.py`, `pricing.py`, `sales.py` and `menu.py` only take and return values; `format_report(summary, printed_at)`; 26 core tests with no files or mocks, plus 4 shell tests; 30 tests                                                                                                      |

The **Commit** column is each Lesson's `lesson-N-done`.

## The café

| File                   | What it is                                                                                                      |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| `cafe/report.py`       | the report; from Lesson 10, only the pure part of it                                                            |
| `cafe/menu.py`         | the price list: `load_prices()` reads `data/prices.csv`; from Lesson 10, `parse_prices(rows)`                   |
| `cafe/pricing.py`      | from Lesson 2: `line_price`; from Lesson 4, `DISCOUNTS`; from Lesson 7, `percent_off` and `take_percent_off`    |
| `cafe/sales.py`        | from Lesson 3: `Sale`, `tidy` and `load_sales`; from Lesson 6, `read_sales`; from Lesson 10, `parse_sale`       |
| `cafe/shell.py`        | from Lesson 10: `read_rows`, `read_sales`, `read_prices`, `append_lines` and `main`                             |
| `cafe/__main__.py`     | `python -m cafe [SALES_FILE]`; from Lesson 9, any number of files                                               |
| `data/sales.csv`       | 19 lines on 12 receipts, from 07:32 to 12:30; some item names need tidying (` scone`, `Flat White`, `tea `)     |
| `data/prices.csv`      | 7 items, in pence: latte 320, flat white 340, tea 220, hot chocolate 350, croissant 260, scone 250, toastie 480 |
| `tools/make_sales.py`  | `python tools/make_sales.py 200000 > big-sales.csv`: a big sales file, the same every time (for Lesson 9)       |
| `tools/peak_memory.py` | `python tools/peak_memory.py big-sales.csv`: runs `python -m cafe` and prints the peak memory (for Lesson 9)    |
| `NOTES.md`             | from Lesson 1: every side effect and hidden input in the report                                                 |
| `audit.log`            | not committed: the report (and, until Lesson 10, the tests) add a line to it for every line priced              |

Discount codes: `STAFF` 25% off, `STUDENT` 10% off, `TWOFORONE` pay for one item in every two. The report, at every
tag (with `First sale 09:26` until `lesson-3-done`), then a last line such as `Printed 2026-12-03 09:15`:

```text
$ python -m cafe
LEARN CAFE DAILY SALES
First sale                 07:32
Receipts                      12
Croissant x7              £18.20
Flat white x5             £14.45
Hot chocolate x3           £7.00
Latte x6                  £18.56
Scone x5                   £9.75
Tea x4                     £8.58
Toastie x4                £16.32
Total                     £92.86
Discounted lines               9
Best seller            croissant
Biggest order  R007 croissant x6
Printed 2026-12-03 09:15
```

## Every Lesson's commands

These are commands the Lessons can run, at the tag shown, with what they print (run with Python 3.15.2 on macOS).
`test.sh` checks each one.

### Lesson 1: What Is Functional Programming? (`lesson-1-start`)

```text
$ python -m pytest -q                 # 6 passed
$ git status --short                  # ?? audit.log: the tests wrote it
$ grep -n -e "global" -e "open(" -e "print(" -e "datetime.now" cafe/report.py   # 12 lines
$ python -c "from cafe import report; report.daily_report('data/sales.csv'); report.daily_report('data/sales.csv')" | grep -e "^Total" -e "^First"
First sale                 09:26
Total                     £92.86
First sale                 09:26
Total                    £278.58      # three times: the module's totals, and load_sales's shared default list
$ python -c "from cafe.report import money; print(money(9286), money(9286))"
£92.86 £92.86                         # a pure function: same input, same output
```

### Lesson 2: Pure Functions (`lesson-2-start`, `lesson-2-property`, then `lesson-2-done`)

```text
$ python -c "from cafe import report; print(report.price_line('latte', 2, '')); print(report.price_line('latte', 2, '')); print(report.grand_total)"
640
640
1280                                  # same answer twice, but the day's total changed
$ git restore --source lesson-2-property -- cafe tests   # the pure line_price and its tests
$ python -m pytest -q tests/test_pricing.py
...
E       Failing test case: test_a_discount_never_takes_off_more_than_it_says(
E           unit_price=1,
E           quantity=5,
E           discount='STUDENT',
E       )
1 failed, 6 passed
$ python -c "from cafe.pricing import line_price; print(line_price(350, 1, 'STAFF'))"   # 262 (87.5p off is 25%; 88p came off)
$ git restore --source lesson-2-done -- cafe/pricing.py
$ python -m pytest -q                 # 9 passed; line_price(350, 1, 'STAFF') is now 263
```

### Lessons 3 to 10

```text
# Lesson 3, lesson-3-start
$ python -c "from cafe.report import load_sales; print(len(load_sales('data/sales.csv')), len(load_sales('data/sales.csv')))"
19 38
$ python -m cafe | head -2            # First sale 09:26: biggest_order sorted the list in place
# Lesson 3, lesson-3-done: "19 19" from cafe.sales.load_sales; assigning to a Sale's field raises
#   dataclasses.FrozenInstanceError: cannot assign to field 'quantity'

# Lesson 5, lesson-5-start: running daily_report twice in one session prints Total £92.86, then £185.72;
#   at lesson-5-done, £92.86 both times

# Lesson 9, lesson-9-start then lesson-9-done
$ python tools/make_sales.py 200000 > big-sales.csv
$ python tools/peak_memory.py big-sales.csv   # start: Peak memory: 78.7 MB; done: Peak memory: 1.1 MB
$ python -m cafe data/sales.csv data/sales.csv   # done: two days, 24 receipts, Total £185.72

# Lesson 10, lesson-10-start then lesson-10-done
$ git grep -n -e "open(" -e "print(" -e "datetime" -- cafe   # start: in menu.py, report.py and sales.py; done: only shell.py
$ python -m pytest -q tests/test_report.py   # done: 10 passed, 3 of them hypothesis properties, with no files or mocks
```

These are only the checks `test.sh` makes; the Lessons that use each tag run more commands, and record their real
output, in their own Terminal Labs.

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it: `01-start`
is the whole starting code, and every later folder holds only the files that change (plus `_remove.txt`, listing
any files to delete, though none do yet). [`test.sh`](test.sh) checks every exercise the Lessons rely on; CI runs it
on Linux and macOS. The Terminal Labs in the Course show output from this repository, so if you change a snapshot,
run the Labs' commands again and update their output and the commit ids above.
