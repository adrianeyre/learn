#!/usr/bin/env bash
# Tests src/practice/clean-practice/setup.sh: every exercise the Clean Code Lessons rely on must work.
# Usage: bash src/practice/clean-practice/test.sh   (needs Python 3.12+ with the packages in requirements.txt: pytest, ruff
# and mypy; set PYTHON to choose the interpreter). CI runs it on Linux and macOS.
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
  git clean --quiet -fdx --exclude=.venv
}
pytest_q() { "$PYTHON" -m pytest -q -p no:cacheprovider --tb=no "$@"; }
ruff() { "$PYTHON" -m ruff "$@"; }
mypy() { "$PYTHON" -m mypy --no-incremental "$@"; }
cafe() { COLUMNS=80 "$PYTHON" -m cafe "$@" 2>&1 || true; }

bash "$SCRIPT" >/dev/null
cd learn-clean-practice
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
git rev-parse --verify --quiet lesson-6-hints >/dev/null || fail "tag lesson-6-hints is missing"
git rev-parse --verify --quiet one-big-commit >/dev/null || fail "branch one-big-commit is missing"
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should end at lesson-10-done"
pass "tags and branches created"

# Identical history on every platform (fixed dates and identity).
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-12-01T09:01" ] \
  || fail "first commit has the wrong author or date"
pass "commits have fixed authors and dates"

# The tests stay green at every step, and the receipt never changes: only how the code reads.
expected="$(printf '%s\n' "LEARN CAFE" "Latte x2           £6.40" "Scone x1           £2.50" \
  "Subtotal           £8.90" "Discount          -£0.89" "Total              £8.01" \
  "VAT included       £1.33" "Stamps           0 of 10" "Free drinks: 1")"
kitchen="$(printf '%s\n' "KITCHEN" "1 x scone" "1 x toastie")"
for ref in $(git tag --list 'lesson-*') one-big-commit; do
  at "$ref"
  pytest_q >/dev/null || fail "tests fail at $ref"
  [ "$(cafe latte=2 scone --discount STUDENT --card LC-0001)" = "$expected" ] || fail "the receipt changed at $ref"
  [ "$(cafe latte=2 scone toastie --kitchen)" = "$kitchen" ] || fail "the kitchen ticket changed at $ref"
done
pass "tests pass, and the receipt and kitchen ticket are the same, at every tag"

# Lesson 1: 13 tests pass, but the tangled code hides two mistakes: a mocha is free and latte=two is one latte.
at lesson-1-start
pytest_q | grep -q "^13 passed" || fail "lesson-1-start should have 13 passing tests"
out="$(cafe latte mocha latte=two)"
echo "$out" | grep -q "^Latte x2           £6.40$" || fail "lesson-1-start should quietly drop the mocha ($out)"
grep -q "^def calc(o, d = None, c = None, k = False, w = 24, cur = '£', save_to = None, lang = \"en\"):$" \
  cafe/receipts.py || fail "lesson-1-start should have the tangled calc"
at lesson-1-done
[ -f NOTES.md ] || fail "lesson-1-done should have NOTES.md"
pass "lesson-1-start is tangled but green, and lesson-1-done adds NOTES.md"

# Lesson 2: every cryptic name is gone, and the tests still pass.
at lesson-2-start
[ "$(git grep -c -w calc -- cafe tests | wc -l | tr -d ' ')" = 3 ] || fail "calc should be in 3 files at lesson-2-start"
at lesson-2-done
git grep -q -w -e calc -e useFD -e dict_cards -e crd -- cafe tests && fail "lesson-2-done should have no old names"
git grep -q "^def make_receipt(order, discount_code = None, card_number = None, kitchen = False" cafe/receipts.py \
  || fail "lesson-2-done should have make_receipt"
pass "lesson-2-done renames calc, useFD, dict_cards and crd"

# Lesson 3: making a receipt quietly stamps the card, until it's split into small functions.
at lesson-3-start
"$PYTHON" -c "
from cafe import loyalty
from cafe.receipts import make_receipt
card = loyalty.new_card('LC-0001', 'Sam')
make_receipt({'latte': 2}, card_number='LC-0001')
assert card.stamps == 2, card.stamps
" || fail "make_receipt should add stamps at lesson-3-start"
at lesson-3-done
pytest_q tests/test_receipts.py -k does_not_change_the_card | grep -q "^1 passed" \
  || fail "lesson-3-done should test that a receipt doesn't change the card"
pass "make_receipt adds stamps at lesson-3-start, and doesn't at lesson-3-done"

# Lesson 4: the misleading comments go, and docstrings arrive.
at lesson-4-start
grep -q "# 10% off for students and staff" cafe/receipts.py || fail "lesson-4-start should have the wrong comment"
at lesson-4-done
grep -q "# 10% off for students and staff" cafe/receipts.py && fail "lesson-4-done should drop the wrong comment"
"$PYTHON" -c "import cafe.receipts as r; assert r.make_receipt.__doc__ and r.discount_for.__doc__" \
  || fail "lesson-4-done should have docstrings"
pass "lesson-4-done replaces wrong comments with docstrings"

# Lesson 5: ruff format and ruff check both complain, until pyproject.toml is added and they're fixed.
at lesson-5-start
ruff format --check --no-cache . >/dev/null 2>&1 && fail "ruff format should want changes at lesson-5-start"
[ ! -e pyproject.toml ] || fail "lesson-5-start should have no pyproject.toml"
git show lesson-5-done:pyproject.toml >pyproject.toml
out="$(ruff check --no-cache --output-format concise . 2>&1 || true)"
echo "$out" | grep -q "^Found 23 errors." || fail "ruff check should find 23 errors at lesson-5-start ($out)"
rm pyproject.toml
at lesson-5-done
ruff format --check --no-cache . >/dev/null || fail "ruff format should be happy at lesson-5-done"
ruff check --no-cache . >/dev/null || fail "ruff check should pass at lesson-5-done"
pass "ruff finds 23 problems at lesson-5-start, and none at lesson-5-done"

# Lesson 6: mypy finds a real mistake once there are type hints, and the fix makes the till say so.
at lesson-6-start
out="$(mypy cafe 2>&1 || true)"
echo "$out" | grep -q "^Found 2 errors in 1 file" || fail "mypy cafe should find 2 errors at lesson-6-start ($out)"
at lesson-6-hints
out="$(mypy 2>&1 || true)"
echo "$out" | grep -q 'error: Argument 1 to "add_stamps" has incompatible type "LoyaltyCard | None"; expected "LoyaltyCard"  \[arg-type\]' \
  || fail "mypy should find the unknown card at lesson-6-hints ($out)"
cafe latte --card LC-9999 | grep -q "AttributeError: 'NoneType' object has no attribute 'stamps'" \
  || fail "an unknown card should crash at lesson-6-hints"
at lesson-6-done
mypy | grep -q "^Success: no issues found in 5 source files" || fail "mypy should pass at lesson-6-done"
cafe latte --card LC-9999 | grep -q "^python -m cafe: error: there is no loyalty card LC-9999$" \
  || fail "an unknown card should be a clear error at lesson-6-done"
pass "mypy finds the unknown card at lesson-6-hints, and passes at lesson-6-done"

# Lesson 7: mistakes are hidden at the start, and clear errors at the end.
at lesson-7-start
cafe latte mocha | grep -q "^Total              £3.20$" || fail "a mocha should be quietly dropped at lesson-7-start"
cafe latte --discount STUDNET | grep -q "^Total              £3.20$" || fail "STUDNET should be ignored at lesson-7-start"
at lesson-7-done
[ "$(cafe latte mocha | tail -1)" = "python -m cafe: error: 'mocha' isn't on the menu" ] || fail "mocha should be an error"
[ "$(cafe latte --discount STUDNET | tail -1)" = "python -m cafe: error: 'STUDNET' isn't a discount code: use STUDENT or STAFF" ] \
  || fail "STUDNET should be an error"
[ "$(cafe latte=two | tail -1)" = "python -m cafe: error: latte=two: how many must be a whole number, such as latte=2" ] \
  || fail "latte=two should be an error"
[ "$(cafe latte=0 | tail -1)" = "python -m cafe: error: latte=0: order at least one latte" ] || fail "latte=0 should be an error"
pytest_q | grep -q "^18 passed" || fail "lesson-7-done should have 18 passing tests"
pass "lesson-7-start hides mistakes, and lesson-7-done reports each one clearly"

# Lessons 5 to 10: once they're set up, ruff and mypy stay happy.
for ref in lesson-5-done lesson-6-done lesson-7-done lesson-8-done lesson-9-done lesson-10-done one-big-commit; do
  at "$ref"
  ruff format --check --no-cache . >/dev/null || fail "ruff format should be happy at $ref"
  ruff check --no-cache . >/dev/null || fail "ruff check should pass at $ref"
  if [ "$ref" != lesson-5-done ]; then mypy >/dev/null || fail "mypy should pass at $ref"; fi
done
pass "ruff format, ruff check and mypy pass from the Lesson that sets each up onwards"

# Lesson 8: the flag argument, the magic numbers and the deep nesting are gone.
at lesson-8-start
grep -q "kitchen: bool = False" cafe/receipts.py || fail "lesson-8-start should have the kitchen flag"
grep -q "subtotal \* 25 // 100" cafe/receipts.py || fail "lesson-8-start should have the magic 25"
at lesson-8-done
grep -q "kitchen: bool" cafe/receipts.py && fail "lesson-8-done should have no kitchen flag"
grep -q 'DISCOUNT_PERCENTAGES = {"STUDENT": 10, "STAFF": 25}' cafe/receipts.py || fail "lesson-8-done should name the discounts"
pytest_q tests/test_command_line.py | grep -q "^4 passed" || fail "lesson-8-done should test parse_order"
pass "lesson-8-done removes the flag, names the numbers and tests parse_order"

# Lesson 9: the code nobody uses is gone, and the drinks are listed once.
at lesson-9-start
grep -q "class RewardRule" cafe/loyalty.py || fail "lesson-9-start should have RewardRule"
at lesson-9-done
git grep -q -e RewardRule -e hooks -e tier -e history -e save_to -e lang -- cafe && fail "lesson-9-done should remove unused code"
[ "$(git grep -c '"hot chocolate"' -- cafe | wc -l | tr -d ' ')" = 1 ] || fail "lesson-9-done should list drinks in one file"
pass "lesson-9-done removes unused code and lists the drinks once"

# Lesson 10: the gift receipt as one big commit, and as three small ones; the big one hides a price change.
[ "$(git rev-list --count lesson-10-start..lesson-10-done)" = 3 ] || fail "lesson-10-done should be 3 commits on"
[ "$(git rev-list --count lesson-10-start..one-big-commit)" = 1 ] || fail "one-big-commit should be 1 commit"
[ "$(git diff --name-only lesson-10-start one-big-commit | wc -l | tr -d ' ')" = 4 ] || fail "one-big-commit should change 4 files"
[ "$(git diff --stat lesson-10-done one-big-commit -- cafe/receipts.py | tail -1)" = " 1 file changed, 1 insertion(+), 1 deletion(-)" ] \
  || fail "the only difference in receipts.py should be the staff discount"
at one-big-commit
cafe tea "flat white=2" brownie --discount STAFF | grep -q "^Discount          -£3.21$" || fail "the big commit should change the staff discount"
for ref in lesson-10-done one-big-commit; do
  at "$ref"
  [ "$(cafe latte=2 scone --gift)" = "$(printf '%s\n' "LEARN CAFE" "GIFT RECEIPT" "Latte x2" "Scone x1")" ] \
    || fail "the gift receipt is wrong at $ref"
done
pass "the gift receipt is one big commit on one-big-commit, and three small ones on main"

# Running again refuses to overwrite, unless --force.
cd "$WORK"
if bash "$SCRIPT" >/dev/null 2>&1; then fail "it should refuse to overwrite an existing folder"; fi
bash "$SCRIPT" --force >/dev/null || fail "--force should recreate the folder"
bash "$SCRIPT" "$WORK/custom place" >/dev/null || fail "a folder with a space in its name should work"
[ -d "$WORK/custom place/.git" ] || fail "custom folder not created"
pass "re-runs, --force and custom folders work"

echo "✓ all Clean Code practice repo checks passed on $(uname -s) with $(git --version) and $("$PYTHON" --version)"
