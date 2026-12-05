# Clean Code practice repository

The Clean Code Course's Lessons use a small **Practice Repository**: the Learn Café's receipts and loyalty cards in
plain Python 3 (PRD §10.30). It works, and its `pytest` tests pass, but it is hard to read on purpose: cryptic names,
one long function, comments that are wrong, messy formatting, no type hints, errors swallowed by a bare `except:`,
magic numbers, deep nesting, a flag argument, copied code, and "reward rules" nobody uses. Each Lesson makes it a
little easier to read while the tests stay green, and the receipt it prints never changes.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/clean-practice/setup.sh            # creates ./learn-clean-practice
bash learn/src/practice/clean-practice/setup.sh --force    # start again from scratch
cd learn-clean-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt               # pytest, ruff and mypy, with every version pinned
python -m pytest -q
python -m cafe latte=2 scone --discount STUDENT --card LC-0001
git switch --create lesson-1 lesson-1-start
```

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer and Python 3.12 or newer, and never changes
your global Git settings. The café uses only the standard library. `pytest`, `ruff` (formatter and linter) and
`mypy` (type checker) are pinned developer tools (PRD §10.1): `requirements.txt` pins `pytest==9.2.0`,
`ruff==0.17.6` and `mypy==2.4.1`, and everything they need. Every commit has a fixed author and date, so commit ids
are the same on every computer and Lessons can quote them.

Scope is readability at the level of lines and functions. Structural changes, such as splitting a class or adding
an interface, belong to the SOLID Principles Course and its `src/practice/solid-practice/` repository.

## Tags and branches

Each `lesson-N-start` is the same commit as `lesson-(N-1)-done`, and `main` is the same commit as `lesson-10-done`.
Start a Lesson with, for example, `git switch --create lesson-3 lesson-3-start`.

| Lesson                        | Commit    | At `lesson-N-start`                                                                                                                                                     | At `lesson-N-done`                                                                                                                                                                                                                           |
| ----------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Why Readability Matters     | `29b9678` | `e9c262c`: the tangled café, 13 tests passing. `calc(o, d, c, k, w, cur, save_to, lang)` in `cafe/receipts.py` does everything                                          | adds `NOTES.md`: 16 things that slowed the reader down, each fixed by a later Lesson. No code changes                                                                                                                                        |
| 2 Names That Explain          | `2578dba` | names such as `calc`, `o`, `d`, `t`, `tmp`, `lst`, `final`, `crd`, `fd`, `useFD`, `dict_cards`, `p`                                                                     | `make_receipt(order, discount_code, card_number, kitchen, width, currency, ...)`, `PRICES`, `LoyaltyCard`, `new_card`, `find_card`, `add_stamps`, `redeem_free_drink`, `cards`; tests updated to match. Formatting and comments untouched    |
| 3 Small, Focused Functions    | `0722a65` | `make_receipt` is 50 lines with 8 arguments, and quietly adds stamps to the card                                                                                        | `make_receipt` reads like a recipe; `priced_items`, `kitchen_ticket`, `item_lines`, `discount_for`, `total_lines`, `stamp_lines`; takes a `card`, not a number; `__main__` adds the stamps; `WIDTH` and `CURRENCY` replace 2 arguments       |
| 4 Comments, Docstrings & ...  | `675c22f` | `# 10% off for students and staff` (staff get 25%), `# add VAT` (it's already in), `# make the receipt`, `#print("DEBUG", lines)`, `# kitchen only needs food`          | wrong and repeating comments gone; a "why" comment on VAT; `is_drink(item)` replaces the kitchen comment; PEP 257 docstrings on modules and public functions; helpers renamed `_item_lines` and so on                                        |
| 5 Formatting & Linters        | `551acd4` | no `pyproject.toml`; mixed quotes and spacing, `;`, `import os, sys`, `!= None`, `== True`, a bare `except:`                                                            | `pyproject.toml` with `[tool.ruff]` (`line-length = 100`, `select = ["E", "W", "F", "I", "N", "B", "UP"]`); `ruff format --check .` and `ruff check .` pass; the bare `except:` has `# noqa: E722` until Lesson 7                            |
| 6 Type Hints for Readers      | `9778cf9` | no type hints; `mypy cafe` finds 2 errors, `mypy --strict cafe` 34                                                                                                      | every function hinted, `[tool.mypy]` (`files = ["cafe"]`, `strict = true`); `mypy` passes; an unknown card is a clear error. **`lesson-6-hints`** (`8a8dcbf`) is in between: hints added, and `mypy` finds the bug                           |
| 7 Handling Errors Cleanly     | `61f2d43` | `except:` drops an item not on the menu (a mocha is free); `except Exception:` turns `latte=two` into 1; an unknown discount code is ignored                            | `cafe/errors.py`: `CafeError`, `UnknownItemError`, `UnknownDiscountError`; `menu.price_of` raises; `python -m cafe` prints clear errors; `"BLE"` added to ruff's `select`; 18 tests                                                          |
| 8 Spotting Code Smells        | `13145bc` | `main()` is 35 lines; `10`, `25`, `6` and `10`; `discount_for`, `add_stamps` and `redeem_free_drink` nest 3 to 5 deep; `kitchen=True` flag; price layout copied 5 times | `parse_order` and helpers out of `main()` (with `tests/test_command_line.py`, 22 tests); `DISCOUNT_PERCENTAGES`, `VAT_RATE_PERCENT`, `STAMPS_FOR_A_FREE_DRINK`; guard clauses; `kitchen_ticket` called directly; `_format_price` and `_line` |
| 9 Keep It Simple              | `1f1ca3d` | `RewardRule`, `DrinkRule`, `rules`, `hooks`, `tier`, `currency`, `history`, `save_to`, `lang`: unused; the drinks listed in `receipts.py` and again in `loyalty.py`     | all removed; `DRINKS` and `is_drink` live once, in `menu.py`; `LoyaltyCard` is a `@dataclass`; `add_stamps` is 4 lines                                                                                                                       |
| 10 Code That's Easy to Review | `7a2b312` | the finished café                                                                                                                                                       | a gift receipt (`python -m cafe latte=2 scone --gift`) added in **three small commits**; branch **`one-big-commit`** (`1dab2c3`) adds the same in one commit called "Updates", with a staff discount change hidden in it                     |

The **Commit** column is each Lesson's `lesson-N-done`. `lesson-6-hints` and `one-big-commit` are the only refs
that aren't a Lesson's start or end.

## The café

| File               | What it is                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------- |
| `cafe/menu.py`     | `PRICES` in pence (7 items); from Lesson 7, `price_of(item)`; from Lesson 9, `DRINKS` and `is_drink`    |
| `cafe/receipts.py` | the receipt (`make_receipt`) and the kitchen ticket; from Lesson 10, `gift_receipt`                     |
| `cafe/loyalty.py`  | loyalty cards: a stamp for every drink, and a free drink for every ten stamps                           |
| `cafe/errors.py`   | from Lesson 7: `CafeError` and the errors that come from it                                             |
| `cafe/__main__.py` | `python -m cafe ITEMS [--discount CODE] [--card NUMBER] [--kitchen]`; Sam's card `LC-0001` has 8 stamps |
| `NOTES.md`         | from Lesson 1: the reader's list of what slowed them down                                               |
| `pyproject.toml`   | from Lesson 5: settings for `ruff`, and from Lesson 6, for `mypy`                                       |

The same receipt comes out at every tag, and `test.sh` checks it:

```text
$ python -m cafe latte=2 scone --discount STUDENT --card LC-0001
LEARN CAFE
Latte x2           £6.40
Scone x1           £2.50
Subtotal           £8.90
Discount          -£0.89
Total              £8.01
VAT included       £1.33
Stamps           0 of 10
Free drinks: 1
```

## Every Lesson's commands

These are the commands the Lessons run, at the tag shown, with what they print (run with Python 3.15.2 on macOS).
`test.sh` checks each one.

### Lesson 1: Why Readability Matters (`lesson-1-start`)

```text
$ python -m pytest -q
13 passed
$ wc -l cafe/*.py                     # 155 lines in all; cafe/receipts.py is 55, almost all of it calc
$ python -m cafe latte mocha latte=two
LEARN CAFE
Latte x2           £6.40             # the mocha vanished and latte=two became one latte, without a word
Subtotal           £6.40
Total              £6.40
VAT included       £1.06
```

`NOTES.md` at `lesson-1-done` is the list a reader might make; the Lesson asks the Learner to write their own first.

### Lesson 2: Names That Explain (`lesson-2-start`, then `lesson-2-done`)

```text
$ git grep -n -w calc                 # 10 lines in cafe/__main__.py, cafe/receipts.py and tests/test_receipts.py
$ git grep -n -w calc                 # at lesson-2-done: nothing (exit status 1)
$ python -m pytest -q                 # 13 passed, before and after
$ git diff --stat lesson-2-start lesson-2-done
```

Renames at `lesson-2-done` (old → new): `calc` → `make_receipt`; `o` → `order`; `d` → `discount_code`; `c` →
`card_number`; `k` → `kitchen`; `w` → `width`; `cur` → `currency`; `lst` → `lines`; `t`, which held the subtotal,
→ `subtotal`; `final` → `total`; `x` → `item`; `o[x]` → `quantity`; `tmp` → `line_price`; `s` → `shown_price`
(and `stamps`); `amt` → `discount`; `v` → `vat`; `crd` (instance) → `card`; `p` → `PRICES`; class `crd` →
`LoyaltyCard` with `n`, `nm`, `s`, `fd` → `number`, `name`, `stamps`, `free_drinks`; `dict_cards` → `cards`; `new`
→ `new_card`; `find` → `find_card`; `stamp` → `add_stamps` (and `got` → `earned`, `r` → `rule`, `h` → `hook`);
`useFD` → `redeem_free_drink`; in `__main__.py`, `ap` → `parser`, `a` → `args`, `i` → `word`, `n` → `item`, `q` →
`quantity`, `c` → `sams_card`.

### Lesson 3: Small, Focused Functions (`lesson-3-start`, then `lesson-3-done`)

At `lesson-3-start`, making a receipt for card `LC-0001` adds 2 stamps to it (a hidden side effect). At
`lesson-3-done`, `tests/test_receipts.py::test_making_a_receipt_does_not_change_the_card` checks it doesn't, and
`python -m pytest -q` reports 15 passed.

### Lesson 4: Comments, Docstrings & Self-Explaining Code (`lesson-4-start`, then `lesson-4-done`)

```text
$ git grep -n "#" -- cafe             # every comment, to sort into "why" and "what"
$ python -c "import cafe.receipts; help(cafe.receipts.make_receipt)"   # at lesson-4-done, shows the docstring
$ python -m pytest -q                 # 15 passed
```

### Lesson 5: Formatting & Linters (`lesson-5-start`, then `lesson-5-done`)

Order matters, because `pyproject.toml` sets the line length: without it `ruff format` uses 88 and also
reformats `tests/test_receipts.py`.

```text
$ ruff format --check .               # no pyproject.toml: "5 files would be reformatted, 4 files already formatted"
$ ruff check .                        # no pyproject.toml, ruff's defaults: "Found 10 errors."
  (create pyproject.toml as at lesson-5-done)
$ ruff check .                        # "Found 23 errors." (E501, E701, E702, E711, E712, E722, E401, F401, I001, B007)
$ ruff format .                       # "4 files reformatted, 5 files left unchanged"
$ ruff check .                        # "Found 14 errors." [*] 6 fixable
$ ruff check --fix .                  # "Found 13 errors (5 fixed, 8 remaining)."
  (fix the 8 by hand: `is not None`, `if kitchen:`, `_` for unused loop variables, `# noqa: E722`)
$ ruff format .                       # "1 file reformatted": removing `import json` left a gap
$ ruff check .                        # "All checks passed!"
```

### Lesson 6: Type Hints for Readers (`lesson-6-start`, `lesson-6-hints`, then `lesson-6-done`)

```text
$ mypy cafe                           # lesson-6-start: "Found 2 errors in 1 file (checked 5 source files)"
                                      #   (Need type annotation for "cards" and "hooks")
$ mypy --strict cafe                  # lesson-6-start: "Found 34 errors in 3 files (checked 5 source files)"
$ mypy                                # lesson-6-hints, with [tool.mypy] in pyproject.toml:
cafe/__main__.py:35: error: Argument 1 to "add_stamps" has incompatible type "LoyaltyCard | None"; expected "LoyaltyCard"  [arg-type]
Found 1 error in 1 file (checked 5 source files)
$ python -m cafe latte --card LC-9999 # lesson-6-hints: AttributeError: 'NoneType' object has no attribute 'stamps'
$ mypy                                # lesson-6-done: "Success: no issues found in 5 source files"
$ python -m cafe latte --card LC-9999 # lesson-6-done: "python -m cafe: error: there is no loyalty card LC-9999"
```

To show that Python doesn't check hints when the code runs, at `lesson-6-done`:
`python -c "from cafe.receipts import discount_for; print(discount_for(890.0, 'STUDENT'))"` prints `89.0`, a
float, although the hint says `int`.

### Lesson 7: Handling Errors Cleanly (`lesson-7-start`, then `lesson-7-done`)

```text
$ python -m cafe latte mocha          # start: a receipt for one latte; done: python -m cafe: error: 'mocha' isn't on the menu
$ python -m cafe latte --discount STUDNET   # start: no discount; done: ... error: 'STUDNET' isn't a discount code: use STUDENT or STAFF
$ python -m cafe latte=two            # start: one latte; done: ... error: latte=two: how many must be a whole number, such as latte=2
$ python -m cafe latte=0              # done: python -m cafe: error: latte=0: order at least one latte
$ python -m pytest -q                 # done: 18 passed
$ ruff check .                        # done, with "BLE" selected: All checks passed!
```

Each error is printed after argparse's two-line `usage:` message, and the exit status is 2. `find_card` still
returns `None` for an unknown card (not finding a card is normal), while `price_of` raises (an unknown item is a
mistake): the Lesson compares the two.

### Lesson 8: Spotting Code Smells (`lesson-8-start`, then `lesson-8-done`)

The smells and their fixes are in the table above. `python -m pytest -q` reports 22 passed at `lesson-8-done`, and
`ruff check .`, `ruff format --check .` and `mypy` all pass. Class-level and structural smells point to SOLID.

### Lesson 9: Keep It Simple: YAGNI, DRY & KISS (`lesson-9-start`, then `lesson-9-done`)

```text
$ git grep -n -e RewardRule -e hooks -e tier -e history -e save_to -e lang -- cafe   # start: the unused code
$ git grep -n '"hot chocolate"' -- cafe                     # start: menu.py, receipts.py and loyalty.py; done: menu.py only
$ git diff --stat lesson-9-start lesson-9-done
$ python -m pytest -q                                       # 22 passed
```

### Lesson 10: Code That's Easy to Review (`lesson-10-start`, then `lesson-10-done`, and `one-big-commit`)

```text
$ git log --oneline lesson-10-start..main
7a2b312 Print a gift receipt with python -m cafe --gift
2747f8e Add gift receipts, which list the items without prices
a4cd436 Move the item label into its own function
$ git show --stat --format='%h %s' one-big-commit
1dab2c3 Updates

 README.md              |  1 +
 cafe/__main__.py       |  6 +++++-
 cafe/receipts.py       | 16 ++++++++++++++--
 tests/test_receipts.py | 14 ++++++++++----
 4 files changed, 30 insertions(+), 7 deletions(-)
$ git diff lesson-10-done one-big-commit    # the hidden change: "STAFF": 25 became 30, and the test was changed to match
```

The big commit also leaves `discount_for`'s docstring saying 25%. The small commits have bodies that say why
(`git log lesson-10-start..main`). There's no pull request in the repository: the Lesson writes the description for
the three commits, and rewrites review comments, on the page.

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it: `01-start`
is the whole starting code, and every later folder holds only the files that change (plus `_remove.txt`, listing any
files to delete, though none do yet). `branch-one-big-commit` is the side branch. [`test.sh`](test.sh) checks every
exercise the Lessons rely on; CI runs it on Linux and macOS. The Terminal Labs in the Course show output from this
repository, so if you change a snapshot, run the Labs' commands again and update their output.
