#!/usr/bin/env bash
# Tests src/practice/tdd-practice/setup.sh: every exercise the Test-Driven Development Lessons rely on must work.
# Usage: bash src/practice/tdd-practice/test.sh   (needs Python 3.12+ with the packages in requirements.txt;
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
pytest_q() { "$PYTHON" -m pytest -q -p no:cacheprovider --tb=line "$@"; }

bash "$SCRIPT" >/dev/null
cd learn-tdd-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10; do
  git rev-parse --verify --quiet "lesson-$n-start" >/dev/null || fail "tag lesson-$n-start is missing"
done
for n in 2 3 4 5 6 7 8 9 10; do
  git rev-parse --verify --quiet "lesson-$n-done" >/dev/null || fail "tag lesson-$n-done is missing"
done
for t in lesson-2-red lesson-2-green lesson-3-red lesson-3-right-reason lesson-4-fake-it lesson-4-triangulate \
  lesson-8-red lesson-9-acceptance lesson-9-till lesson-10-characterised; do
  git rev-parse --verify --quiet "$t" >/dev/null || fail "tag $t is missing"
done
for b in no-tests safety-net redeem-bug-before redeem-bug-after real-devices hardwired-edges; do
  git rev-parse --verify --quiet "$b" >/dev/null || fail "branch $b is missing"
done
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should end at lesson-10-done"
pass "tags and branches created"

# Identical history on every platform (fixed dates and identity).
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-03-02T09:01" ] \
  || fail "first commit has the wrong author or date"
pass "commits have fixed authors and dates"

# Every Lesson's starting and finishing point, and every green step, has passing tests.
for ref in $(git tag --list 'lesson-*-start' 'lesson-*-done') lesson-2-green lesson-4-fake-it lesson-10-characterised; do
  at "$ref"
  out="$(pytest_q 2>&1)" && continue
  # A project with no tests yet is fine (pytest's exit code 5).
  echo "$out" | grep -q "^no tests ran" || fail "tests fail at $ref ($out)"
done
pass "tests pass at every lesson-N-start, lesson-N-done and green step"

# Lesson 1: the untested quick card gets 8 stamps wrong, and tests catch it.
at lesson-1-start
{ pytest_q || true; } | grep -q "^no tests ran" || fail "lesson-1-start should have no tests"
at no-tests
[ "$("$PYTHON" -m loyalty.quick_card 8)" = "8 stamps: 0 free drinks" ] || fail "no-tests should give 0 free drinks for 8 stamps"
at safety-net
out="$(pytest_q || true)"
echo "$out" | grep -q "^FAILED tests/test_quick_card.py::test_eight_stamps_earn_a_free_drink" || fail "safety-net should catch the bug ($out)"
echo "$out" | grep -q "^1 failed, 3 passed" || fail "safety-net should fail 1 of 4 tests ($out)"
pass "the quick card gets 8 stamps wrong, and the safety net catches it"

# Lesson 2: red, green, refactor on format_price.
at lesson-2-red
{ pytest_q || true; } | grep -q "assert '' == '£3.20'" || fail "lesson-2-red should fail on an empty price"
at lesson-2-green
[ "$("$PYTHON" -c 'from loyalty.money import format_price; print(format_price(325))')" = "£3.250" ] \
  || fail "the quick green code should get 325 wrong"
at lesson-2-done
[ "$("$PYTHON" -c 'from loyalty.money import format_price; print(format_price(325), format_price(205))')" = "£3.25 £2.05" ] \
  || fail "the refactored code should get 325 and 205 right"
pass "red, then a quick green, then a refactor that keeps the test passing"

# Lesson 3: the first test fails for the wrong reason, then the right one.
at lesson-3-red
{ pytest_q 2>&1 || true; } | grep -q "No module named 'loyalty.card'" || fail "lesson-3-red should fail to import the card"
at lesson-3-right-reason
{ pytest_q || true; } | grep -q "assert 0 == 1" || fail "lesson-3-right-reason should fail on 0 stamps"
pass "the first test fails to import, then fails for the right reason"

# Lesson 4: the fake passes one test; a second example forces the real rule.
at lesson-4-triangulate
out="$(pytest_q || true)"
echo "$out" | grep -q "^FAILED tests/test_card.py::test_sixteen_drinks_earn_two_free_drinks" || fail "triangulation should fail ($out)"
echo "$out" | grep -q "assert 1 == 2" || fail "the fake should give 1 free drink for 16 drinks ($out)"
pass "a second example breaks the fake"

# Lesson 5: the same bug, reported by unhelpful and by clear test names.
at redeem-bug-before
out="$(pytest_q || true)"
echo "$out" | grep -q "^FAILED tests/test_redeem.py::test_1 " || fail "redeem-bug-before should fail test_1 ($out)"
echo "$out" | grep -q "^FAILED tests/test_redeem.py::test_redeem_stuff " || fail "redeem-bug-before should fail test_redeem_stuff ($out)"
at redeem-bug-after
out="$(pytest_q || true)"
echo "$out" | grep -q "^FAILED tests/test_redeem.py::test_redeeming_a_free_drink_uses_it_up " || fail "redeem-bug-after ($out)"
echo "$out" | grep -q "^2 failed, 7 passed" || fail "redeem-bug-after should fail 2 tests ($out)"
pass "the same bug, with unhelpful and clear test names"

# Lesson 6: real devices can't run in a test.
at real-devices
{ pytest_q || true; } | grep -q "RuntimeError: no card reader connected" || fail "real-devices should fail on the card reader"
pass "a test with the real card reader fails"

# Lesson 7: expiry and lucky stamps can't be tested with the real clock and random.
at hardwired-edges
pytest_q -rs tests/test_card_edges.py | grep -q "2 skipped" || fail "hardwired-edges should skip 2 tests"
at lesson-7-done
pytest_q tests/test_card_edges.py tests/test_store.py | grep -q "^9 passed" || fail "lesson-7-done edge tests should pass"
pass "the clock, luck and files are under the tests' control"

# Lesson 8: bug 42 is reproduced by a failing test, then fixed.
at lesson-8-start
[ -f bugs/42-a-round-of-drinks.md ] || fail "bug 42's report is missing"
at lesson-8-red
out="$(pytest_q || true)"
echo "$out" | grep -q "^FAILED tests/test_card.py::test_a_round_of_drinks_that_passes_eight_stamps_earns_a_free_drink" \
  || fail "lesson-8-red should reproduce bug 42 ($out)"
echo "$out" | grep -q "^1 failed, 21 passed" || fail "only the new test should fail ($out)"
pass "bug 42 is reproduced by one failing test"

# Lesson 9: the acceptance test stays red until the last layer is done.
at lesson-9-acceptance
{ pytest_q 2>&1 || true; } | grep -q "No module named 'loyalty.till'" || fail "lesson-9-acceptance should fail to import the till"
at lesson-9-till
out="$(pytest_q || true)"
echo "$out" | grep -q "^FAILED tests/test_till_acceptance.py::" || fail "only the acceptance test should fail ($out)"
echo "$out" | grep -q "^1 failed, 25 passed" || fail "lesson-9-till should fail 1 test ($out)"
at lesson-9-done
out="$("$PYTHON" -m loyalty --card card-42 --drinks 8)"
echo "$out" | grep -q "^Free drink earned!$" || fail "eight drinks at the till should earn a free drink ($out)"
echo "$out" | grep -q "^(text to card-42) You've earned a free drink at the Learn Café!$" || fail "the text should be printed ($out)"
[ -f cards.json ] || fail "the till should save cards.json"
pass "outside-in: the acceptance test goes green, and the till runs"

# Lesson 10: the old report prints the same before and after its sums are pulled out.
at lesson-10-start
before="$("$PYTHON" -m legacy.daily_report)"
echo "$before" | grep -q "^Takings: £47.7$" || fail "the old report should print £47.7 ($before)"
at lesson-10-done
[ "$("$PYTHON" -m legacy.daily_report)" = "$before" ] || fail "the report should print the same after the refactoring"
pass "the old report prints exactly the same after it is changed"

# Running again refuses to overwrite, unless --force.
cd "$WORK"
if bash "$SCRIPT" >/dev/null 2>&1; then fail "it should refuse to overwrite an existing folder"; fi
bash "$SCRIPT" --force >/dev/null || fail "--force should recreate the folder"
bash "$SCRIPT" "$WORK/custom place" >/dev/null || fail "a folder with a space in its name should work"
[ -d "$WORK/custom place/.git" ] || fail "custom folder not created"
pass "re-runs, --force and custom folders work"

echo "✓ all TDD practice repo checks passed on $(uname -s) with $(git --version) and $("$PYTHON" --version)"
