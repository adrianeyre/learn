#!/usr/bin/env bash
# Tests src/practice/fp-practice/setup.sh: every exercise the Functional Programming Concepts Lessons rely on must work.
# Usage: bash src/practice/fp-practice/test.sh   (needs Python 3.12+ with the packages in requirements.txt: pytest and
# hypothesis; set PYTHON to choose the interpreter). CI runs it on Linux and macOS.
set -euo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
PYTHON="${PYTHON:-python3}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
cd "$WORK"
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
# at REF — check out REF with a clean working tree.
at() {
  git switch --quiet --detach "$1"
  git clean --quiet -fdx --exclude=.venv --exclude=big-sales.csv
}
pytest_q() { "$PYTHON" -m pytest -q -p no:cacheprovider --tb=no "$@"; }
# report [FILE...] — the report, without its last line (the time it was printed, which changes).
report() { "$PYTHON" -m cafe "$@" 2>&1 | sed '$d'; }
py() { "$PYTHON" -c "$1" 2>&1 || true; }

bash "$SCRIPT" >/dev/null
cd learn-fp-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10; do
  for end in start done; do
    git rev-parse --verify --quiet "lesson-$n-$end" >/dev/null || fail "tag lesson-$n-$end is missing"
  done
done
for n in 2 3 4 5 6 7 8 9 10; do
  [ "$(git rev-parse "lesson-$n-start")" = "$(git rev-parse "lesson-$((n - 1))-done")" ] \
    || fail "lesson-$n-start should be the same commit as lesson-$((n - 1))-done"
done
[ "$(git rev-parse lesson-2-property^)" = "$(git rev-parse lesson-2-start)" ] || fail "lesson-2-property should follow lesson-2-start"
[ "$(git rev-parse lesson-2-done^)" = "$(git rev-parse lesson-2-property)" ] || fail "lesson-2-done should follow lesson-2-property"
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should end at lesson-10-done"
pass "tags created"

# Identical history on every platform (fixed dates and identity).
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-12-01T09:01" ] \
  || fail "first commit has the wrong author or date"
pass "commits have fixed authors and dates"

# The same report at every tag (except the first sale's time, fixed in Lesson 3), and the tests stay green.
expected() {
  printf '%s\n' "LEARN CAFE DAILY SALES" "First sale                 $1" "Receipts                      12" \
    "Croissant x7              £18.20" "Flat white x5             £14.45" "Hot chocolate x3           £7.00" \
    "Latte x6                  £18.56" "Scone x5                   £9.75" "Tea x4                     £8.58" \
    "Toastie x4                £16.32" "Total                     £92.86" "Discounted lines               9" \
    "Best seller            croissant" "Biggest order  R007 croissant x6"
}
for ref in $(git tag --list 'lesson-*'); do
  at "$ref"
  case "$ref" in
    lesson-1-* | lesson-2-* | lesson-3-start) first_sale="09:26" ;;
    *) first_sale="07:32" ;;
  esac
  [ "$(report)" = "$(expected "$first_sale")" ] || fail "the report is wrong at $ref ($(report))"
  "$PYTHON" -m cafe | tail -1 | grep -Eq "^Printed [0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}$" \
    || fail "the report should end with the time it was printed at $ref"
  if [ "$ref" != lesson-2-property ]; then pytest_q >/dev/null || fail "tests fail at $ref"; fi
done
pass "the report is the same, and the tests pass, at every tag"

# Lesson 1: hidden state and hidden I/O. A second run in the same Python prints three times the takings, and
# running the tests leaves audit.log behind.
at lesson-1-start
pytest_q | grep -q "^6 passed" || fail "lesson-1-start should have 6 passing tests"
[ "$(git status --porcelain)" = "?? audit.log" ] || fail "running the tests should leave audit.log behind"
out="$(py "from cafe import report; report.daily_report('data/sales.csv'); report.daily_report('data/sales.csv')")"
[ "$(echo "$out" | grep '^Total' | tr -s ' ')" = "$(printf 'Total £92.86\nTotal £278.58')" ] \
  || fail "a second run should print three times the takings at lesson-1-start ($out)"
[ "$(git grep -c -e 'global' -e 'open(' -e 'print(' -e 'datetime.now' -- cafe/report.py)" = "cafe/report.py:12" ] \
  || fail "lesson-1-start's report.py should have 12 lines with global, open(, print( or datetime.now"
at lesson-1-done
[ -f NOTES.md ] || fail "lesson-1-done should add NOTES.md"
[ "$(git diff --name-only lesson-1-start lesson-1-done)" = NOTES.md ] || fail "lesson-1-done should change only NOTES.md"
pass "lesson-1-start hides state and I/O, and lesson-1-done adds NOTES.md"

# Lesson 2: price_line reads prices, changes the totals and writes the log; line_price only returns a number.
# At lesson-2-property, hypothesis finds the float rounding mistake the example tests miss.
at lesson-2-start
grep -q "prices = menu.load_prices()" cafe/report.py || fail "price_line should read the prices at lesson-2-start"
[ ! -e cafe/pricing.py ] || fail "lesson-2-start should have no pricing.py"
at lesson-2-property
out="$("$PYTHON" -m pytest -q -p no:cacheprovider 2>&1 || true)"
echo "$out" | grep -q "^1 failed, 8 passed" || fail "lesson-2-property should have 1 failing test ($out)"
echo "$out" | grep -q "^FAILED tests/test_pricing.py::test_a_discount_never_takes_off_more_than_it_says" \
  || fail "hypothesis should find the discount mistake at lesson-2-property"
echo "$out" | grep -q "unit_price=1," && echo "$out" | grep -q "quantity=5," && echo "$out" | grep -q "discount='STUDENT'," \
  || fail "hypothesis should shrink the mistake to 1p x 5 with STUDENT ($out)"
[ "$(py 'from cafe.pricing import line_price; print(line_price(1, 5, "STUDENT"), line_price(350, 1, "STAFF"))')" = "4 262" ] || fail "1p x 5 STUDENT should be 4p, and a STAFF hot chocolate 262p, at lesson-2-property"
at lesson-2-done
pytest_q | grep -q "^9 passed" || fail "lesson-2-done should have 9 passing tests"
[ "$(py 'from cafe.pricing import line_price; print(line_price(1, 5, "STUDENT"), line_price(350, 1, "STAFF"))')" = "5 263" ] || fail "1p x 5 STUDENT should be 5p, and a STAFF hot chocolate 263p, at lesson-2-done"
git grep -q -e "open(" -e "global" -e "print(" -e "import" -- cafe/pricing.py && fail "pricing.py should be pure at lesson-2-done"
pass "lesson-2-property finds the rounding mistake with hypothesis, and lesson-2-done fixes it"

# Lesson 3: a shared default list and an in-place sort; then tuples, frozen dataclasses and replace.
at lesson-3-start
[ "$(py "from cafe.report import load_sales; print(len(load_sales('data/sales.csv')), len(load_sales('data/sales.csv')))")" = "19 38" ] \
  || fail "load_sales should keep the first call's sales at lesson-3-start"
[ "$(py "from cafe.report import load_sales, biggest_order; s = load_sales('data/sales.csv', []); biggest_order(s); print(s[0]['time'])")" = "09:26" ] \
  || fail "biggest_order should reorder the caller's list at lesson-3-start"
at lesson-3-done
[ "$(py "from cafe.sales import load_sales; print(len(load_sales('data/sales.csv')), len(load_sales('data/sales.csv')))")" = "19 19" ] \
  || fail "load_sales should return the same sales every time at lesson-3-done"
py "from cafe.sales import load_sales; s = load_sales('data/sales.csv'); s[0].quantity = 5" | grep -q "^dataclasses.FrozenInstanceError: cannot assign to field 'quantity'$" \
  || fail "a Sale should be frozen at lesson-3-done"
grep -q "replace(sale, item=" cafe/sales.py || fail "tidy should use dataclasses.replace at lesson-3-done"
pytest_q | grep -q "^13 passed" || fail "lesson-3-done should have 13 passing tests"
pass "lesson-3-start shares and changes lists, and lesson-3-done uses tuples and frozen dataclasses"

# Lesson 4: an if/elif chain of discount codes becomes a dict of functions.
at lesson-4-start
[ "$(grep -c 'discount == "' cafe/pricing.py)" = 3 ] || fail "lesson-4-start should have an if/elif chain of 3 codes"
at lesson-4-done
grep -q 'discount == "' cafe/pricing.py && fail "lesson-4-done should have no if/elif chain"
[ "$(py 'from cafe.pricing import DISCOUNTS; print(sorted(DISCOUNTS))')" = "['', 'STAFF', 'STUDENT', 'TWOFORONE']" ] \
  || fail "lesson-4-done should have a DISCOUNTS dict"
grep -q "max(sold, key=sold.get)" cafe/report.py || fail "best_seller should pass sold.get to max at lesson-4-done"
pytest_q | grep -q "^15 passed" || fail "lesson-4-done should have 15 passing tests"
pass "lesson-4-done looks up discount functions in a dict"

# Lesson 5: the module-level totals go, so a second run prints the same report.
at lesson-5-start
out="$(py "from cafe import report; report.daily_report('data/sales.csv'); report.daily_report('data/sales.csv')")"
[ "$(echo "$out" | grep '^Total' | tr -s ' ')" = "$(printf 'Total £92.86\nTotal £185.72')" ] \
  || fail "a second run should print twice the takings at lesson-5-start ($out)"
at lesson-5-done
out="$(py "from cafe import report; report.daily_report('data/sales.csv'); report.daily_report('data/sales.csv')")"
[ "$(echo "$out" | grep '^Total' | tr -s ' ')" = "$(printf 'Total £92.86\nTotal £92.86')" ] \
  || fail "a second run should print the same total at lesson-5-done ($out)"
git grep -q -e "global" -e "^sold = " -e "^takings = " -- cafe/report.py && fail "lesson-5-done should have no module-level totals"
for word in "map(" "filter(" "reduce("; do grep -q "$word" cafe/report.py || fail "lesson-5-done should use $word"; done
pytest_q | grep -q "^17 passed" || fail "lesson-5-done should have 17 passing tests"
pass "lesson-5-done adds up the day with map, filter and reduce, so a second run prints the same"

# Lesson 6: loops that build lists become comprehensions, and the sales are read by a generator.
at lesson-6-start
[ "$(grep -c '\.append(' cafe/report.py cafe/sales.py | tr '\n' ' ')" = "cafe/report.py:2 cafe/sales.py:1 " ] \
  || fail "lesson-6-start should build lists with append"
at lesson-6-done
git grep -q "\.append(" -- cafe && fail "lesson-6-done should not append to lists"
[ "$(py 'import inspect; from cafe.sales import read_sales; print(inspect.isgeneratorfunction(read_sales))')" = True ] \
  || fail "read_sales should be a generator function at lesson-6-done"
pytest_q | grep -q "^19 passed" || fail "lesson-6-done should have 19 passing tests"
pass "lesson-6-done uses comprehensions and a generator"

# Lesson 7: two near-copies of a percentage discount become a closure and a partial.
at lesson-7-start
grep -q "def staff_discount" cafe/pricing.py && grep -q "def student_discount" cafe/pricing.py \
  || fail "lesson-7-start should have staff_discount and student_discount"
grep -q "lambda sale: sale_price(prices, sale)" cafe/report.py || fail "lesson-7-start should price with a lambda"
at lesson-7-done
[ "$(py 'from cafe.pricing import percent_off; f = percent_off(25); print(f(480, 2), f.__closure__[0].cell_contents)')" = "720 25" ] \
  || fail "percent_off should make a closure at lesson-7-done"
grep -q '"STUDENT": partial(take_percent_off, 10)' cafe/pricing.py || fail "STUDENT should use partial at lesson-7-done"
grep -q "map(partial(sale_price, prices), sales)" cafe/report.py || fail "the report should price with partial at lesson-7-done"
pytest_q | grep -q "^22 passed" || fail "lesson-7-done should have 22 passing tests"
pass "lesson-7-done makes discounts with a closure and with partial"

# Lesson 8: one long daily_report becomes a pipeline of small, tested functions.
at lesson-8-start
[ "$(awk '/^def daily_report/,0' cafe/report.py | wc -l | tr -d ' ')" = 22 ] || fail "daily_report should be 22 lines at lesson-8-start"
at lesson-8-done
[ "$(py 'from cafe.report import pipe, compose; print(pipe(3, str, len), compose(str, len)(345))')" = "1 3" ] \
  || fail "lesson-8-done should have pipe and compose"
grep -q "report_lines = compose(summarise, format_report)" cafe/report.py || fail "lesson-8-done should compose the report"
pytest_q | grep -q "^27 passed" || fail "lesson-8-done should have 27 passing tests"
pass "lesson-8-done builds the report as a pipeline"

# Lesson 9: the report reads a big file all at once at the start, and lazily at the end.
at lesson-9-start
"$PYTHON" tools/make_sales.py 20000 >big-sales.csv
[ "$(wc -l <big-sales.csv | tr -d ' ')" = 20001 ] || fail "make_sales should make 20000 lines"
[ "$(sed -n 2p big-sales.csv)" = "R1,07:00,croissant,1," ] || fail "make_sales should make the same file every time"
big_start="$(report big-sales.csv)"
peak="$("$PYTHON" tools/peak_memory.py big-sales.csv | sed 's/^Peak memory: \([0-9]*\)\..*/\1/')"
[ "$peak" -ge 5 ] || fail "lesson-9-start should need at least 5 MB for 20000 lines (it needed ${peak} MB)"
at lesson-9-done
[ "$(report big-sales.csv)" = "$big_start" ] || fail "lesson-9-done should print the same report for the big file"
peak="$("$PYTHON" tools/peak_memory.py big-sales.csv | sed 's/^Peak memory: \([0-9]*\)\..*/\1/')"
[ "$peak" -le 1 ] || fail "lesson-9-done should need under 2 MB for 20000 lines (it needed ${peak} MB)"
for word in groupby chain; do git grep -q "$word" -- cafe || fail "lesson-9-done should use $word"; done
report data/sales.csv data/sales.csv | grep -q "^Total                    £185.72$" || fail "lesson-9-done should read two files"
rm big-sales.csv
pytest_q | grep -q "^28 passed" || fail "lesson-9-done should have 28 passing tests"
pass "lesson-9-done reads and sums a big file lazily, in far less memory"

# Lesson 10: every file, print and clock moves into cafe/shell.py; the core is tested without mocks.
at lesson-10-start
git grep -q -e "open(" -e "print(" -e "datetime" -- cafe/report.py || fail "lesson-10-start's report.py should do I/O"
at lesson-10-done
git grep -q -e "open(" -e "print(" -e "datetime" -e "import csv" -- cafe/report.py cafe/pricing.py cafe/sales.py cafe/menu.py \
  && fail "lesson-10-done's core should do no I/O"
git grep -q -e "monkeypatch" -e "unittest.mock" -e "patch(" -- tests && fail "lesson-10-done's tests should use no mocks"
git grep -q "capsys" -- tests/test_report.py && fail "lesson-10-done's core tests should not capture output"
pytest_q | grep -q "^30 passed" || fail "lesson-10-done should have 30 passing tests"
pytest_q tests/test_report.py tests/test_pricing.py tests/test_sales.py | grep -q "^26 passed" \
  || fail "the core should have 26 tests that touch no files"
pass "lesson-10-done keeps all I/O in the shell, and tests the core without mocks"

# Running again refuses to overwrite, unless --force.
cd "$WORK"
if bash "$SCRIPT" >/dev/null 2>&1; then fail "it should refuse to overwrite an existing folder"; fi
bash "$SCRIPT" --force >/dev/null || fail "--force should recreate the folder"
bash "$SCRIPT" "$WORK/custom place" >/dev/null || fail "a folder with a space in its name should work"
[ -d "$WORK/custom place/.git" ] || fail "custom folder not created"
pass "re-runs, --force and custom folders work"

echo "✓ all Functional Programming Concepts practice repo checks passed on $(uname -s) with $(git --version) and $("$PYTHON" --version)"
