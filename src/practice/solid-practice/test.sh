#!/usr/bin/env bash
# Tests src/practice/solid-practice/setup.sh: every exercise the SOLID Principles Lessons rely on must work.
# Usage: bash src/practice/solid-practice/test.sh   (needs Python 3.12+ with the packages in requirements.txt;
# set PYTHON to choose the interpreter). CI runs it on Linux and macOS.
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

bash "$SCRIPT" >/dev/null
cd learn-solid-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8; do
  git rev-parse --verify --quiet "lesson-$n-start" >/dev/null || fail "tag lesson-$n-start is missing"
done
for n in 2 3 4 5 6 7; do
  git rev-parse --verify --quiet "lesson-$n-done" >/dev/null || fail "tag lesson-$n-done is missing"
done
for b in receipt-change-tangled receipt-change-split student-discount-before student-discount-after loyalty-card \
  over-engineered-sign; do
  git rev-parse --verify --quiet "$b" >/dev/null || fail "branch $b is missing"
done
[ "$(git rev-parse main)" = "$(git rev-parse lesson-7-done)" ] || fail "main should end at lesson-7-done"
pass "tags and branches created"

# Identical history on every platform (fixed dates and identity).
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-01-12T09:01" ] \
  || fail "first commit has the wrong author or date"
pass "commits have fixed authors and dates"

# Every Lesson's starting and finishing point has passing tests.
for ref in $(git tag --list 'lesson-*') student-discount-before student-discount-after over-engineered-sign; do
  at "$ref"
  pytest_q >/dev/null || fail "tests fail at $ref"
done
pass "tests pass at every lesson-N-start and lesson-N-done tag"

# Lesson 1 and 2: one receipt change breaks the pricing tests in the tangled code, but only the receipt
# tests once the parts are split up.
at receipt-change-tangled
out="$(pytest_q || true)"
echo "$out" | grep -q "^3 failed, 11 passed" || fail "receipt-change-tangled should fail 3 tests ($out)"
[ "$(echo "$out" | grep -c '^FAILED tests/test_order_system.py')" = 3 ] || fail "the failures should be in test_order_system.py"
at receipt-change-split
out="$(pytest_q || true)"
echo "$out" | grep -q "^1 failed, " || fail "receipt-change-split should fail 1 test ($out)"
echo "$out" | grep -q '^FAILED tests/test_receipts.py' || fail "the failure should be in test_receipts.py"
pass "a receipt change breaks pricing tests before Single Responsibility, and only receipt tests after"

# Lesson 3: adding a discount edits PriceCalculator before Open/Closed, but not after.
[ "$(git diff --name-only lesson-3-start student-discount-before -- cafe)" = cafe/pricing.py ] \
  || fail "student-discount-before should change only cafe/pricing.py"
[ "$(git diff --name-only lesson-3-done student-discount-after -- cafe)" = cafe/discounts.py ] \
  || fail "student-discount-after should change only cafe/discounts.py"
pass "a new discount edits pricing.py before Open/Closed, and only discounts.py after"

# Lesson 4: a gift card without enough balance crashes the till, until it keeps the promise.
at lesson-4-start
out="$("$PYTHON" -m cafe latte --pay giftcard:1.00 2>&1 || true)"
echo "$out" | grep -q "GiftCardError: gift card balance £1.00 is too low" || fail "lesson-4-start should crash ($out)"
at lesson-4-done
out="$("$PYTHON" -m cafe latte --pay giftcard:1.00 2>&1 || true)"
[ "$out" = "Sorry: payment declined: gift card balance £1.00 is too low" ] || fail "lesson-4-done should decline ($out)"
pass "the gift card breaks the payment promise at lesson-4-start, and keeps it at lesson-4-done"

# Lesson 5: closing time crashes on the toaster, until the interface is split.
at lesson-5-start
"$PYTHON" -m cafe.closing >/dev/null 2>&1 && fail "closing should crash at lesson-5-start"
at lesson-5-done
"$PYTHON" -m cafe.closing | grep -q "Kitchen closed" || fail "closing should work at lesson-5-done"
pass "closing time crashes on the toaster at lesson-5-start, and works at lesson-5-done"

# Lesson 6: the tests print real receipts until OrderService is given its printer.
at lesson-6-start
pytest_q >/dev/null
[ -f receipts.txt ] || fail "tests at lesson-6-start should leave receipts.txt behind"
at lesson-6-done
pytest_q >/dev/null
[ ! -e receipts.txt ] || fail "tests at lesson-6-done should not print real receipts"
pass "tests print real receipts at lesson-6-start, and use a fake printer at lesson-6-done"

# Lesson 7: the loyalty card discount works on the finished café.
at lesson-7-done
"$PYTHON" -m cafe latte scone --discount LOYALTY | grep -q "^Total                  £3.20$" || fail "LOYALTY should make the scone free"
pass "the loyalty card discount makes the cheapest item free"

# Lesson 8: the over-engineered sign prints exactly what the simple script prints.
at over-engineered-sign
[ "$("$PYTHON" -m sign)" = "$("$PYTHON" print_sign.py)" ] || fail "the two signs should print the same"
pass "the over-engineered sign prints the same as print_sign.py"

# Running again refuses to overwrite, unless --force.
cd "$WORK"
if bash "$SCRIPT" >/dev/null 2>&1; then fail "it should refuse to overwrite an existing folder"; fi
bash "$SCRIPT" --force >/dev/null || fail "--force should recreate the folder"
bash "$SCRIPT" "$WORK/custom place" >/dev/null || fail "a folder with a space in its name should work"
[ -d "$WORK/custom place/.git" ] || fail "custom folder not created"
pass "re-runs, --force and custom folders work"

echo "✓ all SOLID practice repo checks passed on $(uname -s) with $(git --version) and $("$PYTHON" --version)"
