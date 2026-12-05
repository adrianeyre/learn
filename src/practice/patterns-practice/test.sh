#!/usr/bin/env bash
# Tests src/practice/patterns-practice/setup.sh: every exercise the Design Patterns Lessons rely on must work.
# Usage: bash src/practice/patterns-practice/test.sh   (needs Python 3.12+ with the packages in requirements.txt;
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
pytest_q() { "$PYTHON" -B -m pytest -q -p no:cacheprovider --tb=line "$@"; }
cafe() { "$PYTHON" -B -m cafe; }

bash "$SCRIPT" >/dev/null
cd learn-patterns-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10; do
  git rev-parse --verify --quiet "lesson-$n-start" >/dev/null || fail "tag lesson-$n-start is missing"
done
for n in 2 3 4 5 6 7 8 9 10; do
  git rev-parse --verify --quiet "lesson-$n-done" >/dev/null || fail "tag lesson-$n-done is missing"
done
for b in student-discount text-alert pattern-overload; do
  git rev-parse --verify --quiet "$b" >/dev/null || fail "branch $b is missing"
done
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should end at lesson-10-done"
pass "tags and branches created"

# Identical history on every platform (fixed dates and identity).
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-04-06T09:01" ] \
  || fail "first commit has the wrong author or date"
pass "commits have fixed authors and dates"

# Every Lesson's starting and finishing point, and every side branch, has passing tests.
for ref in $(git tag --list 'lesson-*') student-discount text-alert pattern-overload; do
  at "$ref"
  out="$(pytest_q 2>&1)" || fail "tests fail at $ref ($out)"
done
pass "tests pass at every lesson-N-start, lesson-N-done and side branch"

# The till's short shift prints the same at the start and after every refactoring Lesson.
at lesson-1-start
before="$(cafe)"
echo "$before" | grep -q "^Total with happy hour: £5.12$" || fail "the shift should total £5.12 ($before)"
for ref in lesson-2-done lesson-3-done lesson-4-done lesson-5-done lesson-6-done; do
  at "$ref"
  [ "$(cafe)" = "$before" ] || fail "the shift should print the same at $ref"
done
pass "each refactoring keeps the till's shift the same"

# Lesson 1: the starting code chooses with if/elif chains.
at lesson-1-start
[ "$(grep -c 'elif' cafe/orders.py)" = 5 ] || fail "orders.py should have 5 elifs at lesson-1-start"
pass "the starting code is full of if/elif choices"

# Lesson 2: Strategy. A new discount touches only discounts.py and its tests.
at lesson-2-done
grep -q "return self.discount.apply(self.subtotal())" cafe/orders.py || fail "orders.py should use the discount strategy"
[ "$(git diff --name-only lesson-2-done student-discount | tr '\n' ' ')" = "cafe/discounts.py tests/test_discounts.py " ] \
  || fail "student-discount should only change discounts.py and its test"
pass "Strategy: a new discount is one new class"

# Lesson 3: Observer. A new listener doesn't touch the kitchen.
git diff --quiet lesson-3-done text-alert -- cafe/kitchen.py || fail "text-alert should not change the kitchen"
at text-alert
cafe | grep -q "^Text to 07700 900123: your order 1 is ready$" || fail "text-alert should text the customer"
pass "Observer: a new listener subscribes without changing the kitchen"

# Lesson 4: Decorator. Add-ons wrap each other.
at lesson-4-done
[ "$("$PYTHON" -B -c 'from cafe.drinks import *; d = ExtraShot(ExtraShot(OatMilk(Latte()))); print(d.description(), d.cost())')" \
  = "Latte, oat milk, extra shot, extra shot 480" ] || fail "decorators should stack"
pass "Decorator: add-ons stack in any order"

# Lesson 5: Adapter. Acme's terminal doesn't fit the till until it's adapted.
at lesson-5-start
out="$("$PYTHON" -B -c 'from cafe.till import Till; from vendor.acme_pay import AcmeTerminal; t = Till(AcmeTerminal()); t.new_order(); t.add_drink("tea"); t.pay()' 2>&1 || true)"
echo "$out" | grep -q "AttributeError: 'AcmeTerminal' object has no attribute 'charge'" || fail "Acme should not fit the till ($out)"
at lesson-5-done
git diff --quiet lesson-5-start lesson-5-done -- vendor cafe/till.py || fail "the adapter should not change Acme's code or the till"
pass "Adapter: Acme fits the till without changing either"

# Lesson 6: Factory. One place makes drinks.
at lesson-6-start
[ "$(grep -c 'elif' cafe/till.py cafe/online.py | tr '\n' ' ')" = "cafe/till.py:5 cafe/online.py:5 " ] || fail "two copies of the drink-making chain"
at lesson-6-done
! grep -q "elif" cafe/till.py cafe/online.py || fail "the factory should remove the chains"
pass "Factory: one place makes drinks"

# Lesson 7: Command. The undo button.
at lesson-7-done
cafe | grep -q "^Undo: add Tea$" || fail "the shift should undo the tea"
pass "Command: the till can undo"

# Lesson 8: State. The order tests don't change.
git diff --quiet lesson-8-start lesson-8-done -- tests/test_orders.py || fail "test_orders.py should not change in Lesson 8"
at lesson-8-done
! grep -q "elif" cafe/orders.py || fail "orders.py should have no elifs after State"
pass "State: the same tests pass with one class per stage"

# Lesson 9: discounts and listeners are plain functions.
at lesson-9-done
cafe | grep -q "^Kitchen bell: ding! Order 1$" || fail "a lambda should subscribe to the kitchen"
! grep -q "^class" cafe/discounts.py || fail "discounts should be functions"
pass "the Pythonic way: functions instead of one-method classes"

# Lesson 10: the same test passes with 75 lines of patterns or 7 lines of code.
at pattern-overload
[ "$(wc -l <cafe/specials.py | tr -d ' ')" = 75 ] || fail "the overloaded sign should be 75 lines"
at lesson-10-done
[ "$(wc -l <cafe/specials.py | tr -d ' ')" = 7 ] || fail "the plain sign should be 7 lines"
git diff --quiet pattern-overload lesson-10-done -- tests || fail "both signs should have the same tests"
pass "pattern overload: the same test, 75 lines against 7"

# Running again refuses to overwrite, unless --force.
cd "$WORK"
if bash "$SCRIPT" >/dev/null 2>&1; then fail "it should refuse to overwrite an existing folder"; fi
bash "$SCRIPT" --force >/dev/null || fail "--force should recreate the folder"
bash "$SCRIPT" "$WORK/custom place" >/dev/null || fail "a folder with a space in its name should work"
[ -d "$WORK/custom place/.git" ] || fail "custom folder not created"
pass "re-runs, --force and custom folders work"

echo "✓ all Design Patterns practice repo checks passed on $(uname -s) with $(git --version) and $("$PYTHON" --version)"
