# Debugging & Troubleshooting practice repository

The Debugging & Troubleshooting Course's Lessons use a small **Practice Repository**: the Learn Café's till in plain
Python 3 (PRD §10.29). It reads the orders the tills save, works out each bill (subtotal, meal deal, happy hour and
vouchers), prints receipts, gives loyalty points, keeps track of stock and writes the end-of-day report. Each Lesson
has **one planted bug**, small and realistic, with a tag where the bug is in place and a tag where it's fixed.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/debug-practice/setup.sh            # creates ./learn-debug-practice
bash learn/src/practice/debug-practice/setup.sh --force    # start again from scratch
cd learn-debug-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt               # pytest and its own dependencies, every version pinned
python -m pytest
git switch --create lesson-1 lesson-1-start
```

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer and Python 3.12 or newer, and never changes
your global Git settings. The café's code uses only the standard library; `pytest` runs the tests. Every commit has
a fixed author and date, so commit ids are the same on every computer and Lessons can quote them. Nothing reads the
real clock or uses random numbers: every order has its time saved in it, so every command prints the same thing
every time.

## The tags

| Tag              | What it is                                                                                    |
| ---------------- | --------------------------------------------------------------------------------------------- |
| `main`, `v1.0`   | the café with no bugs planted; its tests pass                                                 |
| `lesson-N-start` | the café with Lesson N's bug in it (N = 1 to 10). Its tests still pass: the bug got past them |
| `lesson-N-done`  | one commit on: the bug fixed, plus a regression test that fails if the bug comes back         |

Each `lesson-N-start` is a single commit with nothing before it (except Lesson 7's, see below), so the bug can't be
found by comparing with the commit before. Lessons don't build on each other: `lesson-5-start` has only Lesson 5's
bug. `git diff lesson-N-start lesson-N-done` is the answer, so save it for after the Lesson.

## The café

| File               | What it is                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------- |
| `cafe/__main__.py` | the command line (the entry point): `python -m cafe receipt`, `day`, `stock` and `points`   |
| `cafe/orders.py`   | `Order`, `Line`, `parse_time`, `parse_order` and `load_orders` (`.json` one, `.jsonl` many) |
| `cafe/menu.py`     | `MENU` (13 items, prices in pence), `find(name)` and `format_price(pence)`                  |
| `cafe/till.py`     | `checkout(order)` → `Bill`: `subtotal`, then `meal_deal`, `happy_hour`, `voucher_discount`  |
| `cafe/receipts.py` | `format_receipt(order, bill)`                                                               |
| `cafe/loyalty.py`  | `points_for(total)` (a point per whole pound), `normalise(card)` and `LoyaltyClub`          |
| `cafe/stock.py`    | `RECIPES`, `STARTING_STOCK`, `REORDER_AT`, `use(stock, order)` and `to_reorder(stock)`      |
| `cafe/report.py`   | `daily_report(orders)`, `top_sellers` and `busiest_hour`                                    |
| `tests/`           | one pytest file for each module: 26 tests at `v1.0`                                         |

The rules: prices are in pence (`330` is £3.30). The **meal deal** is 50p off for each coffee and pastry pair.
**Happy hour** is 30% off drinks (coffee, tea and cold drinks) from 3pm to 5pm café time, rounded down to the penny.
The **vouchers** `STUDENT10` and `FRIENDS20` take 10% or 20% off what's left after the other discounts. Times are saved
in UTC with their offset (`2026-05-01T14:30:00+00:00`) and shown in café time, Europe/London, which is UTC+1 in May.

The data in `data/`:

| File                                              | What it is                                                                             |
| ------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `data/orders/1001.json` … `1008.json`             | single orders, one for each Lesson that needs one (1001, 1002, 1004, 1005, 1007, 1008) |
| `data/days/2026-05-01.jsonl`                      | Friday 1 May: 24 orders                                                                |
| `data/days/2026-05-02.jsonl`                      | Saturday 2 May: 64 orders; the 43rd line (order 1243) came from the new kiosk          |
| `data/days/2026-05-04.jsonl` … `2026-05-08.jsonl` | Monday to Friday, 18 orders a day; LC-0042 is on two orders each day                   |
| `data/days/2026-05-09.jsonl`                      | Saturday 9 May: 30 orders that use exactly 12,000 ml of milk                           |

## Every Lesson's bug

Each Lesson below gives the symptom, the command that shows it, what's wrong and the regression test the fix adds.
The output was captured with Python 3.15.2 and pytest 9.2.0; `test.sh` checks each of these. Run them with the
virtual environment active, from the repository's folder.

### Lesson 1: A Debugging Mindset (`lesson-1-start`, then `lesson-1-done`)

**Symptom:** order 1001 (2 lattes and a croissant, on card LC-0042) has a receipt that doesn't add up: the lines come
to £9.10 but the subtotal says £5.80, and the points are too low.

```sh
python -m cafe receipt data/orders/1001.json
# Learn Café              Order 1001
# 2026-05-01 09:05
# ----------------------------------
# 2 x Latte                    £6.60
# 1 x Croissant                £2.50
# ----------------------------------
# Subtotal                     £5.80       lesson-1-done: £9.10
# Discounts                   -£0.50
# Total                        £5.30       lesson-1-done: £8.60
# Points for LC-0042               5       lesson-1-done: 8
```

**The bug:** `till.subtotal` adds up `find(line.item).price` for each line, ignoring `line.qty`; the receipt's lines
use `line_total`, which doesn't. The gap is £3.30: exactly one latte. Hypotheses worth testing: "quantities are
ignored" (an order of one of each adds up; `python -c` with `checkout` on 3 lattes is £6.60 short), "the discount is
wrong" (it's right: one coffee and pastry pair), "a line is skipped". Fixing the symptom would be recomputing the
total inside `receipts.py`; the cause is in `till.py`, which the points and the day report use too.
**Fix:** `sum(line_total(line) for line in lines)`. **Test:** `test_subtotal_counts_every_item_quantity` in
`tests/test_till.py`.

### Lesson 2: Reading Error Messages & Stack Traces (`lesson-2-start`, then `lesson-2-done`)

**Symptom:** the first order from the café's new self-order kiosk, 1002, crashes the till.

```sh
python -m cafe receipt data/orders/1002.json
```

The traceback is **chained** with `from`: first a `ValueError` raised two frames deep inside the standard library's
`_strptime.py`, called from `cafe/orders.py`'s `parse_time` (`return datetime.strptime(text, TIME_FORMAT)`), then
"The above exception was the direct cause of the following exception:", then the café's own error, from
`__main__.py` → `receipt` → `load_orders` → `parse_order`:

```text
ValueError: unconverted data remains: .120+00:00
...
cafe.orders.OrderError: order 1002: can't read the time '2026-05-01T09:15:42.120+00:00'
```

**The bug:** `orders.TIME_FORMAT = "%Y-%m-%dT%H:%M:%S%z"` has no room for the kiosk's milliseconds. The library is
right to refuse; the frame to fix is `parse_time`, the last one in `cafe/`. **Fix:** `datetime.fromisoformat(text)`,
which reads both. **Test:** `test_parse_a_kiosk_time_with_milliseconds` in `tests/test_orders.py`. At
`lesson-2-done` the receipt prints (total £5.50).

More real errors from this repository (any tag; the last line of each):

```sh
python -c "from cafe.orders import parse_order; parse_order({'placed_at': 'soon', 'lines': []})"
# KeyError: 'number'   after "During handling of the above exception, another exception occurred:", the
#                      implicit chain: the error message itself needed data['number'], which wasn't there
python -c "from cafe.menu import find; find('Mocha')"
# KeyError: 'Mocha'                                     a key that isn't in the dictionary
python -c "from cafe.loyalty import points_for; points_for('1290')"
# TypeError: unsupported operand type(s) for //: 'str' and 'int'   the wrong type: text, not a number
python -c "from cafe.loyalty import normalise; normalise(None)"
# AttributeError: 'NoneType' object has no attribute 'strip'      None where an object was expected
python -c "from cafe.orders import parse_time; parse_time('2026-05-01 9:15')"     # at lesson-2-start
# ValueError: time data '2026-05-01 9:15' does not match format '%Y-%m-%dT%H:%M:%S%z'   right type, wrong value
```

### Lesson 3: Reproducing the Bug (`lesson-3-start`, then `lesson-3-done`)

**Symptom:** `bug-reports/missing-points.md` (only at `lesson-3-start`) is a long, messy email from Alex, a customer:
a week of orders, a voucher, paying by phone, a slow app, and, buried in it, "the card scanner wasn't working, so
the new member of staff typed my card number in". Alex says the app shows 57 points.

```sh
python -m cafe points LC-0042 data/days/2026-05-04.jsonl data/days/2026-05-05.jsonl data/days/2026-05-06.jsonl data/days/2026-05-07.jsonl data/days/2026-05-08.jsonl
# LC-0042: 57 points          lesson-3-done: LC-0042: 63 points
python -m cafe points lc-0042 data/days/2026-05-04.jsonl data/days/2026-05-05.jsonl data/days/2026-05-06.jsonl data/days/2026-05-07.jsonl data/days/2026-05-08.jsonl
# lc-0042: 6 points           the missing 6: two orders (1611 on Wednesday, 1711 on Thursday) saved as "lc-0042"
grep -c lc-0042 data/days/*.jsonl
```

**The bug:** `LoyaltyClub.add` and `balance` use the card exactly as typed, so `lc-0042` is a different card from
`LC-0042`. Shrinking the report: the phone, the voucher, the app and the day don't matter; one typed-in card does.
The minimal repro is three lines: `club = LoyaltyClub()`, `club.add("lc-0042", 4)`, `club.balance("LC-0042")` gives
`0`. **Fix:** `normalise(card)` (`card.strip().upper()`) in both. **Test:** `test_a_card_typed_in_by_hand_counts_the_same`
in `tests/test_loyalty.py`, the repro as a failing test (the Test-Driven Development Course's "a bug fix starts with
a failing test").

### Lesson 4: Print Debugging & Logging (`lesson-4-start`, then `lesson-4-done`)

**Symptom:** order 1004 (2 flat whites, an americano and a cinnamon bun, with a STUDENT10 voucher) is too cheap. The
receipt shows the discounts as one line, so you can't see which step went wrong.

```sh
python -m cafe receipt data/orders/1004.json
# Subtotal                    £12.30
# Discounts                   -£2.13       lesson-4-done: -£1.68
# Total                       £10.17       lesson-4-done: £10.62
```

**The bug:** `till.meal_deal` works out `pairs = (coffees + pastries) // 2`, so 3 coffees and 1 pastry make 2 pairs
(£1 off) instead of 1 (50p). Printing the pipeline's values in `checkout` (`print(f"{before=} {deal=} {happy=}
{voucher=}")`) shows `deal=100`; printing inside `meal_deal` shows `coffees=3 pastries=1 pairs=2`. The voucher is
then worked out on the wrong amount too (113 instead of 118). **Fix:** `pairs = min(coffees, pastries)`, plus
`logging`: `till.py` gets `log = logging.getLogger(__name__)` and two `log.debug` calls, and `python -m cafe` gets a
`--debug` option that turns them on (they stay in the code, switched off):

```sh
python -m cafe --debug receipt data/orders/1004.json      # at lesson-4-done; the log goes to stderr
# DEBUG cafe.till: meal deal: coffees=3 pastries=1 pairs=1
# DEBUG cafe.till: order 1004: subtotal=1230 meal_deal=50 happy_hour=0 voucher=118 total=1062
```

**Test:** `test_meal_deal_counts_pairs_not_items` in `tests/test_till.py`.

### Lesson 5: Stepping Through with pdb (`lesson-5-start`, then `lesson-5-done`)

**Symptom:** working out the stock for order 1005 (2 lattes) says the café is out of coffee beans, though it has
3000 g and two lattes need 36 g.

```sh
python -m cafe stock data/orders/1005.json
# cafe.stock.OutOfStock: order 1005: 2 x Latte needs 9000 g of coffee beans, but only 3000 g is left
python -m pdb -m cafe stock data/orders/1005.json
# (Pdb) c                         run until it crashes, then "Entering post mortem debugging" in stock.use
# (Pdb) p needed, per_item, line.qty
# (9000, 18, 2)
```

**The bug:** in `stock.use`, `needed = line.qty` is set once per line and then `needed *= per_item` runs for each
ingredient, so it carries over: milk (the latte's first ingredient) is right, 2 × 250 = 500 ml, but coffee beans
become 500 × 18 = 9000 g. `breakpoint()` at the top of the inner loop, then `n`, `s`, `p needed`, `l`, `w`, `u`,
`d` and `c`, shows `needed` going 2 → 500 → 9000. **Fix:** `needed = per_item * line.qty` inside the inner loop.
**Test:** `test_use_a_drink_made_from_two_ingredients` in `tests/test_stock.py` (the old tests only used
one-ingredient items, which is why they passed). At `lesson-5-done`: `coffee beans 2964 g`, `milk 15500 ml`.

### Lesson 6: Narrowing It Down (`lesson-6-start`, then `lesson-6-done`)

**Symptom:** Saturday's day report crashes, and the traceback doesn't say which of the 64 orders is to blame.

```sh
python -m cafe day data/days/2026-05-02.jsonl
# ... till.py, line 37, in subtotal: return sum(line_total(line) for line in lines)
# TypeError: unsupported operand type(s) for +: 'int' and 'str'
sed -n '1,32p' data/days/2026-05-02.jsonl > /tmp/half.jsonl && python -m cafe day /tmp/half.jsonl   # fine
sed -n '33,64p' data/days/2026-05-02.jsonl > /tmp/half.jsonl && python -m cafe day /tmp/half.jsonl  # breaks
# 33-48 breaks, 33-40 is fine, 41-44 breaks, 41-42 is fine, 43 breaks (44 is fine): 6 halvings
sed -n 43p data/days/2026-05-02.jsonl
# {"number": 1243, ..., "lines": [{"item": "Cinnamon Bun", "qty": "2"}, {"item": "Flat White", "qty": "1"}]}
```

**The bug:** the kiosk saves quantities as text (`"2"`), and `orders.parse_order` passes them straight into `Line`.
`310 * "2"` doesn't fail in Python: it repeats the text 310 times, and the crash only comes later, when `sum` adds
that text to a number. Stubbing `checkout` to return a fixed `Bill` moves the crash to `top_sellers`
(`+=: 'int' and 'str'`), and `busiest_hour` runs fine: the parts that fail all use `qty`, which points at the
parsing. **Fix:** `int(line["qty"])` in `parse_order`.
**Test:** `test_a_quantity_written_as_text_is_a_number` in `tests/test_orders.py`. At `lesson-6-done` the report
says `Takings:       £366.27`.

### Lesson 7: Finding the Commit with git bisect (`lesson-7-start`, then `lesson-7-done`)

`lesson-7-start` is **30 everyday commits after `v1.0`** (new menu items, receipt changes, tests, README), three a
day from 1 to 10 May. One of them broke loyalty points.

**Symptom:** order 1007 (3 lattes and a lemon drizzle, £12.90) earns 13 points; it should be 12, one for each
whole pound.

```sh
python -m cafe receipt data/orders/1007.json
# Points for LC-0042              13       lesson-7-done: 12
git log --oneline v1.0..lesson-7-start | wc -l
# 30
```

The test script (not committed, so it stays put while bisect checks out other commits), `check_points.py`:

```python
from cafe.loyalty import points_for

raise SystemExit(0 if points_for(1290) == 12 else 1)
```

```sh
git bisect start lesson-7-start v1.0      # bad first, then good
git bisect run python check_points.py
# Bisecting: 14 revisions left to test after this (roughly 4 steps)
# [9a33c8c5d63e71a86c050cffdb744a7ccc6f779b] Count loyalty members on the day report
# ... then adc277c Add carrot cake, 9702ca9 Add Earl Grey, 849f275 Tidy up loyalty.py, a298b5b Test the members line
# 849f275c75eafb9ae4991dbc5f459c9ca77ce3d7 is the first bad commit
git show 849f275
git bisect reset
```

**The bug:** commit `849f275` "Tidy up loyalty.py" renamed `total` to `spent`, reworded two docstrings and changed
`total // 100` to `round(spent / 100)`, which rounds £12.90 up to 13 points. The tests didn't catch it because they
use £10.00 and £12.50 (`round` rounds 12.5 to the even number, 12). `git log --oneline v1.0..lesson-7-start --
cafe/loyalty.py` lists `9a8d581 Say what the loyalty club keeps` and `849f275 Tidy up loyalty.py`; bisect needs no
guess about which file to blame, because it tests what the code does. **Fix (`lesson-7-done`):**
`spent // 100`. **Test:** `test_points_are_for_whole_pounds_only` (£12.90 → 12, 99p → 0). The Git Course's History
& Investigation Lesson teaches `git bisect` by hand.

### Lesson 8: Bugs That Hide (`lesson-8-start`, then `lesson-8-done`)

Three bugs that hide, all from one commit that "tidied up happy hour" and let callers add notes to a receipt:

1. **Time zone ("works on my machine").** `till.is_happy_hour` uses `placed_at.astimezone()`, the **computer's**
   time zone, not the café's. Order 1008 (one latte at 14:30 UTC, 15:30 in the café) gets happy hour on a laptop in
   London, but not on a server in UTC:

   ```sh
   python -m cafe receipt data/orders/1008.json           # in London: Total £2.30 (lesson-8-done: £2.31)
   TZ=UTC python -m cafe receipt data/orders/1008.json    # Total £3.30, no happy hour (lesson-8-done: £2.31)
   TZ=UTC python -m pytest                                # 2 failed, 24 passed; in London all 26 pass
   ```

2. **A float.** `happy_hour` returns `drinks - int(drinks * 0.7)`. `330 * 0.7` is `230.99999999999997`, so `int`
   makes it 230 and the discount 100p, not 99p: the £2.30 above. Flat whites (320 × 0.7 = 224.0) come out right,
   which is why the tests passed.
3. **Shared state (a flaky test).** `receipts.format_receipt(order, bill, notes=[])` appends "Happy hour: 30% off
   drinks" to its default list, which is made once and shared by every call, so the note leaks onto every later
   receipt (`python -m cafe receipt data/days/2026-05-01.jsonl`). The tests pass in file order but fail the other
   way round:

   ```sh
   python -m pytest tests/test_receipts.py::test_happy_hour_receipt_has_a_note tests/test_receipts.py::test_receipt_without_happy_hour_has_no_note
   # 1 failed, 1 passed
   ```

**Fixes:** `astimezone(CAFE_TIME)`, `drinks * 30 // 100` in whole pence, and `notes=None` with a new list each call.
**Tests:** `test_happy_hour_is_in_cafe_time_wherever_the_computer_is` (controls the computer's time zone with
`monkeypatch.setenv("TZ", ...)` and `time.tzset()`, for UTC, London, New York and Tokyo),
`test_happy_hour_rounds_down_to_the_penny` and `test_one_receipt_note_does_not_leak_into_the_next`. Compare two
environments with `python --version`, `pip freeze`, `env | sort` and `date`.

### Lesson 9: Debugging Code You Didn't Write (`lesson-9-start`, then `lesson-9-done`)

**Symptom:** the day report's top sellers are the café's **least** popular items.

```sh
python -m cafe day data/days/2026-05-01.jsonl
# Top sellers:   Lemon Drizzle (1), Americano (2), Cinnamon Bun (2)
# lesson-9-done: Top sellers:   Latte (10), Cappuccino (9), Flat White (9)
```

Finding your way in: `python -m cafe --help` and `cafe/__main__.py` (the entry point) → `day` → `daily_report` in
`cafe/report.py` → `top_sellers`; `grep -rn "Top sellers" cafe` jumps straight there; `tests/test_report.py` shows
how the code is meant to be used (and has no test of `top_sellers`). **The bug:** a commit to break ties in A to Z
order sorts with `key=lambda pair: (pair[1], pair[0])`, which puts the smallest counts first; it needs `-pair[1]`.
**Test:** `test_top_sellers_puts_the_most_sold_first` in `tests/test_report.py`.

### Lesson 10: After the Fix (`lesson-10-start`, then `lesson-10-done`)

**Symptom:** the café ran out of milk on Sunday 10 May. Saturday's closing stock report didn't ask for any.

```sh
python -m cafe stock data/days/2026-05-09.jsonl
# milk                    4000 ml     4000 ml        left, and its reorder level
# Reorder: lemon drizzle slices                       lesson-10-done: Reorder: milk, lemon drizzle slices
```

**The bug:** `stock.to_reorder` lists stock `< REORDER_AT` instead of `<=`, so milk at exactly 4000 ml is missed.
The tests only tried levels well below the line. **Fix:** `<=`. **Test:**
`test_reorder_at_exactly_the_reorder_level` in `tests/test_stock.py`: check it fails with `<` put back. `lesson-10-done`
also adds `write-ups/2026-05-10-out-of-milk.md`, a short blameless write-up: what happened, the 5 Whys from "we ran
out of milk" to the root cause ("the boundary of the reorder rule was never tested"), what changed and what's next.

## How it's built

[`setup.sh`](setup.sh) builds `main` (tagged `v1.0`) from [`snapshots/00-cafe`](snapshots/00-cafe), the café with no
bugs. Each Lesson but 7 then gets an orphan history: one commit of `00-cafe` with `NN-…-start` laid over it (the
files with the bug, and any Lesson data), tagged `lesson-N-start`, and one commit of `NN-…-done` (the fix and its
regression test), tagged `lesson-N-done`. Lesson 7 starts from `v1.0` and lays the 30 folders in
`snapshots/07-bisect/` over it one at a time, then `07-bisect-done`. A snapshot folder holds only the files that
change (plus `_remove.txt`, listing any files to delete, if one ever needs it).

[`test.sh`](test.sh) checks everything above: the tags and fixed dates (and `lesson-7-start`'s commit id, `ea4a21d`,
which Lesson 7 quotes), only the standard library and pinned `pytest`, the tests pass at every tag, each regression
test fails on its Lesson's bug, and every symptom and fixed output quoted above, including the `git bisect run` and
the `pdb` post-mortem. CI runs it on Linux and macOS. It sets `PYTHONDONTWRITEBYTECODE=1`, because switching tags
can change a file within a second without changing its size, and Python would then run the old compiled copy.

The Terminal Labs in the Course show output from this repository, so if you change a snapshot, run the Labs'
commands again and update their output. Python's tracebacks change between versions, so the Labs say which one they
used. They were captured in the `python:3.15.2-slim-trixie` Docker image, with the repository at
`/home/you/learn-debug-practice`, so the paths in tracebacks are the ones a Learner would see on Linux.
