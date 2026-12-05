#!/usr/bin/env bash
# Tests src/practice/debug-practice/setup.sh: every bug, symptom and fix the Debugging & Troubleshooting Lessons rely on must work.
# Usage: bash src/practice/debug-practice/test.sh   (needs Python 3.12+ with pytest from requirements.txt; set PYTHON to choose the
# interpreter). CI runs it on Linux and macOS.
set -euo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
PYTHON="${PYTHON:-python3}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
cd "$WORK"
# Switching tags can change a file within the same second without changing its size, and Python would then use the
# old compiled copy; never write one. The café's clocks are in London, so test as if the computer is there too.
export PYTHONDONTWRITEBYTECODE=1 TZ=Europe/London
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
# at REF — check out REF with a clean working tree.
at() {
  git checkout --quiet -- .
  git switch --quiet --detach "$1"
  git clean --quiet -fdx --exclude=.venv
}
pytest_q() { "$PYTHON" -m pytest -q -p no:cacheprovider --tb=line "$@"; }
cafe() { "$PYTHON" -m cafe "$@" 2>&1; }
# expect WHAT ACTUAL EXPECTED — the two outputs are identical.
expect() {
  [ "$2" = "$3" ] || fail "$1: expected
$3
but got
$2"
}
# contains WHAT TEXT LINE — TEXT has LINE as one whole line.
contains() {
  printf '%s\n' "$2" | grep -qxF -- "$3" || fail "$1: expected a line '$3' in
$2"
}

bash "$SCRIPT" >/dev/null
cd learn-debug-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
[ "$(git branch --list | wc -l | tr -d ' ')" = 1 ] || fail "main should be the only branch"
[ "$(git rev-parse main)" = "$(git rev-parse v1.0)" ] || fail "main should be v1.0"
for n in 1 2 3 4 5 6 7 8 9 10; do
  for end in start done; do
    git rev-parse --verify --quiet "lesson-$n-$end" >/dev/null || fail "tag lesson-$n-$end is missing"
  done
  [ "$(git rev-parse "lesson-$n-done^")" = "$(git rev-parse "lesson-$n-start")" ] \
    || fail "lesson-$n-done should be one commit on from lesson-$n-start"
  if [ "$n" != 7 ]; then
    [ "$(git rev-list --count "lesson-$n-start")" = 1 ] || fail "lesson-$n-start should be a history of one commit"
  fi
done
pass "tags created; each Lesson's bug is one commit with nothing before it to compare with"

# Identical history on every platform (fixed dates and identity), so Lessons can quote commit ids.
when() { git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$1"; }
[ "$(when v1.0)" = "Learn Practice <practice@learn.invalid> 2026-04-30T09:01" ] || fail "v1.0 has the wrong author or date"
[ "$(when lesson-10-done)" = "Learn Practice <practice@learn.invalid> 2026-05-20T09:02" ] \
  || fail "lesson-10-done has the wrong author or date"
[ "$(git rev-parse --short lesson-7-start)" = ea4a21d ] || fail "lesson-7-start's commit id changed: update Lesson 7"
pass "commits have fixed authors and dates"

# Plain Python: only pytest and its own dependencies are installed, every one pinned.
[ "$(grep -v '^#' requirements.txt)" = "pytest==9.2.0
iniconfig==2.3.1
packaging==26.4
pluggy==1.7.0
Pygments==2.21.0" ] || fail "requirements.txt should pin pytest and its dependencies only"
for ref in $(git tag --list); do
  if git grep -hE '^[[:space:]]*(import|from) ' "$ref" -- 'cafe/*.py' \
    | grep -vE '^[[:space:]]*(import|from) (argparse|collections|dataclasses|datetime|json|logging|pathlib|sys|zoneinfo|cafe)([ .]|$)'; then
    fail "the café should only import the standard library at $ref"
  fi
done
pass "standard library plus pinned pytest only"

# Every tag's tests pass (the bugs got past them), and each Lesson's new tests fail on its starting code.
for ref in $(git tag --list); do
  at "$ref"
  out="$(pytest_q 2>&1)" || fail "tests fail at $ref ($out)"
done
for n in 1 2 3 4 5 6 7 8 9 10; do
  at "lesson-$n-start"
  tests="$(git diff --name-only "lesson-$n-start" "lesson-$n-done" -- tests)"
  [ -n "$tests" ] || fail "lesson-$n-done should add a test"
  git checkout --quiet "lesson-$n-done" -- tests
  if out="$(pytest_q $tests 2>&1)"; then fail "lesson-$n-done's tests should fail at lesson-$n-start ($out)"; fi
  git reset --quiet --hard
done
pass "tests pass at every tag, and each Lesson's regression test fails on its bug"

# Lesson 1: the subtotal ignores quantities, so the receipt doesn't add up.
receipt_1001() {
  printf '%s\n' "Learn Café              Order 1001" "2026-05-01 09:05" "----------------------------------" \
    "2 x Latte                    £6.60" "1 x Croissant                £2.50" "----------------------------------" \
    "Subtotal                     £$1" "Discounts                   -£0.50" "Total                        £$2" \
    "Points for LC-0042               $3"
}
at lesson-1-start
expect "lesson-1-start receipt" "$(cafe receipt data/orders/1001.json)" "$(receipt_1001 5.80 5.30 5)"
at lesson-1-done
expect "lesson-1-done receipt" "$(cafe receipt data/orders/1001.json)" "$(receipt_1001 9.10 8.60 8)"
pass "Lesson 1: order 1001's receipt says £5.30, then £8.60"

# Lesson 2: the kiosk's time has milliseconds; strptime refuses it, and the OrderError is chained to the ValueError.
at lesson-2-start
out="$(cafe receipt data/orders/1002.json || true)"
contains "lesson-2-start traceback" "$out" "ValueError: unconverted data remains: .120+00:00"
contains "lesson-2-start traceback" "$out" "The above exception was the direct cause of the following exception:"
contains "lesson-2-start traceback" "$out" "cafe.orders.OrderError: order 1002: can't read the time '2026-05-01T09:15:42.120+00:00'"
contains "lesson-2-start traceback" "$out" "    return datetime.strptime(text, TIME_FORMAT)"
[ "$(printf '%s\n' "$out" | grep -c '_strptime.py')" = 2 ] || fail "the traceback should go through two frames in _strptime.py"
out="$("$PYTHON" -c "from cafe.orders import parse_order; parse_order({'placed_at': 'soon', 'lines': []})" 2>&1 || true)"
contains "implicit chaining" "$out" "During handling of the above exception, another exception occurred:"
contains "implicit chaining" "$out" "KeyError: 'number'"
for check in "from cafe.menu import find; find('Mocha')|KeyError: 'Mocha'" \
  "from cafe.loyalty import points_for; points_for('1290')|TypeError: unsupported operand type(s) for //: 'str' and 'int'" \
  "from cafe.loyalty import normalise; normalise(None)|AttributeError: 'NoneType' object has no attribute 'strip'" \
  "from cafe.orders import parse_time; parse_time('2026-05-01 9:15')|ValueError: time data '2026-05-01 9:15' does not match format '%Y-%m-%dT%H:%M:%S%z'"; do
  out="$("$PYTHON" -c "${check%%|*}" 2>&1 || true)"
  [ "$(printf '%s\n' "$out" | tail -1)" = "${check#*|}" ] || fail "expected ${check#*|}, got $out"
done
at lesson-2-done
contains "lesson-2-done receipt" "$(cafe receipt data/orders/1002.json)" "Total                        £5.50"
pass "Lesson 2: a chained traceback through _strptime.py, then a receipt; KeyError, TypeError, AttributeError, ValueError"

# Lesson 3: two of LC-0042's cards were typed in lower case, so their points went missing.
week=(data/days/2026-05-04.jsonl data/days/2026-05-05.jsonl data/days/2026-05-06.jsonl data/days/2026-05-07.jsonl data/days/2026-05-08.jsonl)
at lesson-3-start
[ -f bug-reports/missing-points.md ] || fail "lesson-3-start should have the bug report"
expect "lesson-3-start points" "$(cafe points LC-0042 "${week[@]}")" "LC-0042: 57 points"
expect "lesson-3-start lower case" "$(cafe points lc-0042 "${week[@]}")" "lc-0042: 6 points"
[ "$(git grep -c '"card": "lc-0042"' -- data/days | wc -l | tr -d ' ')" = 2 ] || fail "two days should have a typed-in card"
at lesson-3-done
expect "lesson-3-done points" "$(cafe points LC-0042 "${week[@]}")" "LC-0042: 63 points"
pass "Lesson 3: LC-0042 has 57 points, then 63"

# Lesson 4: the meal deal counts (coffees + pastries) // 2; the fix logs the bill's steps behind --debug.
at lesson-4-start
contains "lesson-4-start receipt" "$(cafe receipt data/orders/1004.json)" "Total                       £10.17"
at lesson-4-done
contains "lesson-4-done receipt" "$(cafe receipt data/orders/1004.json)" "Total                       £10.62"
expect "lesson-4-done --debug" "$("$PYTHON" -m cafe --debug receipt data/orders/1004.json 2>&1 >/dev/null)" \
  "DEBUG cafe.till: meal deal: coffees=3 pastries=1 pairs=1
DEBUG cafe.till: order 1004: subtotal=1230 meal_deal=50 happy_hour=0 voucher=118 total=1062"
[ "$("$PYTHON" -m cafe receipt data/orders/1004.json 2>&1 >/dev/null)" = "" ] || fail "debug logging should be off by default"
pass "Lesson 4: order 1004 costs £10.17, then £10.62, and --debug shows each step"

# Lesson 5: stock.use multiplies by every ingredient in turn; pdb's post-mortem shows it.
at lesson-5-start
out="$(cafe stock data/orders/1005.json || true)"
[ "$(printf '%s\n' "$out" | tail -1)" = "cafe.stock.OutOfStock: order 1005: 2 x Latte needs 9000 g of coffee beans, but only 3000 g is left" ] \
  || fail "lesson-5-start should run out of coffee beans ($out)"
out="$(printf 'c\np needed, per_item, line.qty\nq\n' | "$PYTHON" -m pdb -m cafe stock data/orders/1005.json 2>&1 || true)"
contains "pdb post-mortem" "$out" "(Pdb) (9000, 18, 2)" # pdb prints its prompt with no newline after it
at lesson-5-done
contains "lesson-5-done stock" "$(cafe stock data/orders/1005.json)" "coffee beans             2964 g      1000 g"
pass "Lesson 5: out of coffee beans, seen in pdb's post-mortem, then 2964 g left"

# Lesson 6: one of Saturday's 64 orders, the 43rd line, has its quantities as text.
day=data/days/2026-05-02.jsonl
at lesson-6-start
[ "$(wc -l <"$day" | tr -d ' ')" = 64 ] || fail "Saturday should have 64 orders"
[ "$(cafe day "$day" | tail -1)" = "TypeError: unsupported operand type(s) for +: 'int' and 'str'" ] \
  || fail "lesson-6-start's day report should fail with a TypeError"
half() { sed -n "$1,$2p" "$day" >"$WORK/half.jsonl" && cafe day "$WORK/half.jsonl" >/dev/null; }
half 1 32 || fail "orders 1 to 32 should be fine"
! half 33 64 || fail "orders 33 to 64 should break"
! half 33 48 || fail "orders 33 to 48 should break"
half 33 40 || fail "orders 33 to 40 should be fine"
! half 41 44 || fail "orders 41 to 44 should break"
half 41 42 || fail "orders 41 to 42 should be fine"
! half 43 43 || fail "order 43 should break"
half 44 44 || fail "order 44 should be fine"
contains "line 43" "$(sed -n 43p "$day")" '{"number": 1243, "placed_at": "2026-05-02T14:04:00+00:00", "lines": [{"item": "Cinnamon Bun", "qty": "2"}, {"item": "Flat White", "qty": "1"}]}'
at lesson-6-done
contains "lesson-6-done day report" "$(cafe day "$day")" "Takings:       £366.27"
pass "Lesson 6: halving 64 orders finds order 1243, and the fixed day report takes £366.27"

# Lesson 7: 30 everyday commits after v1.0; git bisect run finds the one that rounds points to the nearest pound.
[ "$(git rev-list --count v1.0..lesson-7-start)" = 30 ] || fail "lesson-7-start should be 30 commits after v1.0"
at lesson-7-start
contains "lesson-7-start receipt" "$(cafe receipt data/orders/1007.json)" "Points for LC-0042              13"
printf 'from cafe.loyalty import points_for\n\nraise SystemExit(0 if points_for(1290) == 12 else 1)\n' >check_points.py
git bisect start --quiet lesson-7-start v1.0 2>/dev/null || git bisect start lesson-7-start v1.0 >/dev/null
out="$(git bisect run "$PYTHON" check_points.py 2>&1)"
git bisect reset --quiet 2>/dev/null || git bisect reset >/dev/null 2>&1
rm check_points.py
printf '%s\n' "$out" | grep -Eq "^849f275c75eafb9ae4991dbc5f459c9ca77ce3d7 is the first '?bad'? commit\$" \
  || fail "git bisect run should find 849f275, Tidy up loyalty.py ($out)"
[ "$(git log -1 --format=%s 849f275)" = "Tidy up loyalty.py" ] || fail "849f275 should be Tidy up loyalty.py"
git show 849f275 -- cafe/loyalty.py | grep -qxF '+    return round(spent / 100)' || fail "849f275 should round to the nearest pound"
at lesson-7-done
contains "lesson-7-done receipt" "$(cafe receipt data/orders/1007.json)" "Points for LC-0042              12"
pass "Lesson 7: git bisect run finds 849f275 in 30 commits"

# Lesson 8: happy hour in the computer's time zone, a float that loses a penny, and a shared default list.
at lesson-8-start
contains "lesson-8-start in London" "$(cafe receipt data/orders/1008.json)" "Total                        £2.30"
contains "lesson-8-start in UTC" "$(TZ=UTC cafe receipt data/orders/1008.json)" "Total                        £3.30"
[ "$("$PYTHON" -c 'print(330 * 0.7, int(330 * 0.7))')" = "230.99999999999997 230" ] || fail "330 * 0.7 should lose a penny"
if TZ=UTC pytest_q >/dev/null 2>&1; then fail "lesson-8-start's tests should fail in UTC"; fi
if pytest_q tests/test_receipts.py::test_happy_hour_receipt_has_a_note tests/test_receipts.py::test_receipt_without_happy_hour_has_no_note >/dev/null 2>&1; then
  fail "lesson-8-start's receipt tests should fail in the other order"
fi
[ "$(cafe receipt data/days/2026-05-01.jsonl | grep -c '^Happy hour')" -gt 5 ] || fail "the happy hour note should leak onto later receipts"
at lesson-8-done
contains "lesson-8-done in London" "$(cafe receipt data/orders/1008.json)" "Total                        £2.31"
contains "lesson-8-done in UTC" "$(TZ=UTC cafe receipt data/orders/1008.json)" "Total                        £2.31"
TZ=UTC pytest_q >/dev/null 2>&1 || fail "lesson-8-done's tests should pass in UTC"
TZ=Asia/Tokyo pytest_q >/dev/null 2>&1 || fail "lesson-8-done's tests should pass in Tokyo"
pytest_q tests/test_receipts.py::test_happy_hour_receipt_has_a_note tests/test_receipts.py::test_receipt_without_happy_hour_has_no_note >/dev/null 2>&1 \
  || fail "lesson-8-done's receipt tests should pass in any order"
pass "Lesson 8: £2.30 in London and £3.30 in UTC, then £2.31 everywhere; the tests pass in any order and time zone"

# Lesson 9: the day report's top sellers come out least sold first.
at lesson-9-start
contains "lesson-9-start day report" "$(cafe day data/days/2026-05-01.jsonl)" "Top sellers:   Lemon Drizzle (1), Americano (2), Cinnamon Bun (2)"
at lesson-9-done
contains "lesson-9-done day report" "$(cafe day data/days/2026-05-01.jsonl)" "Top sellers:   Latte (10), Cappuccino (9), Flat White (9)"
pass "Lesson 9: the top sellers come out least sold first, then most sold first"

# Lesson 10: milk ends Saturday at exactly its reorder level, and the report doesn't ask for more.
at lesson-10-start
out="$(cafe stock data/days/2026-05-09.jsonl)"
contains "lesson-10-start stock" "$out" "milk                    4000 ml     4000 ml"
contains "lesson-10-start stock" "$out" "Reorder: lemon drizzle slices"
at lesson-10-done
contains "lesson-10-done stock" "$(cafe stock data/days/2026-05-09.jsonl)" "Reorder: milk, lemon drizzle slices"
grep -q '^## Why (the 5 Whys)$' write-ups/2026-05-10-out-of-milk.md || fail "lesson-10-done should have the write-up"
pass "Lesson 10: milk at its reorder level is missed, then reordered, with a write-up"

echo "All Debugging & Troubleshooting practice repository checks passed."
