#!/usr/bin/env bash
# Tests src/practice/ddd-practice/setup.sh: every exercise the Domain-Driven Design Lessons rely on must work.
# Usage: bash src/practice/ddd-practice/test.sh   (needs Python 3.12+ with the packages in requirements.txt;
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
cafe() { "$PYTHON" -m cafe "$@"; }

bash "$SCRIPT" >/dev/null
cd learn-ddd-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10; do
  git rev-parse --verify --quiet "lesson-$n-start" >/dev/null || fail "tag lesson-$n-start is missing"
done
for n in 2 3 4 5 6 7 8 9 10; do
  git rev-parse --verify --quiet "lesson-$n-done" >/dev/null || fail "tag lesson-$n-done is missing"
done
for t in lesson-2-glossary lesson-4-red; do
  git rev-parse --verify --quiet "$t" >/dev/null || fail "tag $t is missing"
done
for b in leaky-loyalty json-in-the-domain; do
  git rev-parse --verify --quiet "$b" >/dev/null || fail "branch $b is missing"
done
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should end at lesson-10-done"
pass "tags and branches created"

# Identical history on every platform (fixed dates and identity).
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-03-02T09:01" ] \
  || fail "first commit has the wrong author or date"
pass "commits have fixed authors and dates"

# Every Lesson's starting and finishing point has passing tests.
for ref in $(git tag --list 'lesson-*-start' 'lesson-*-done'); do
  at "$ref"
  out="$(pytest_q 2>&1)" || fail "tests fail at $ref ($out)"
done
pass "tests pass at every lesson-N-start and lesson-N-done"

# Lesson 1: one tangled till does everything, and "order" means two things.
at lesson-1-start
out="$(cafe order latte croissant --user C42)"
[ "$out" = "$(printf 'Order for C42: latte, croissant\nTotal: £5.80\nPoints: 1\nOrdered from supplier: 12 croissant')" ] \
  || fail "the tangled till should take an order ($out)"
grep -q "def order(self, item)" cafe/system.py || fail "order() should order from the supplier"
pass "the tangled till takes an order and orders croissants from the supplier"

# Lesson 2: the glossary test fails on the old words, then passes once the code uses the café's words.
at lesson-2-glossary
out="$(pytest_q || true)"
echo "$out" | grep -q "^FAILED tests/test_glossary.py::test_the_code_speaks_the_cafes_language" || fail "glossary test should fail ($out)"
echo "$out" | grep -q "say Customer, not user" || fail "the glossary test should say Customer, not user ($out)"
echo "$out" | grep -q "^1 failed, 4 passed" || fail "only the glossary test should fail ($out)"
at lesson-2-done
cafe order latte croissant --customer C42 | grep -q "^Stamps: 1$" || fail "lesson-2-done should say Stamps"
[ -z "$(git grep -n -w -e user -e points -- cafe)" ] || fail "lesson-2-done should not say user or points"
pass "the café's words are written down, then used in the code"

# Lesson 3: three bounded contexts; reaching into another context's insides is caught.
at lesson-3-done
for c in ordering loyalty supplies; do [ -f "cafe/$c/__init__.py" ] || fail "context $c is missing"; done
[ -f CONTEXT_MAP.md ] || fail "CONTEXT_MAP.md is missing"
cafe order latte croissant --customer C42 | grep -q "^Purchase Order raised: 12 croissant$" || fail "lesson-3-done should behave as before"
at leaky-loyalty
out="$(pytest_q || true)"
echo "$out" | grep -q "cafe/loyalty/cards.py:3 reaches into cafe.ordering.menu: use cafe.ordering instead" || fail "leaky-loyalty ($out)"
echo "$out" | grep -q "^1 failed, 10 passed" || fail "only the front-door test should fail ($out)"
pass "Ordering, Loyalty and Supplies, and a leak the boundary test catches"

# Lesson 4: floats go a penny wrong; Money makes it exact; entities are known by their number.
at lesson-4-red
out="$(pytest_q || true)"
echo "$out" | grep -q "assert 5.800000000000001 == 5.8" || fail "lesson-4-red should fail on 5.800000000000001 ($out)"
at lesson-4-done
[ "$("$PYTHON" -c 'from cafe.ordering import Money; print(Money(320) + Money(260), Money(320) == Money(320))')" = "£5.80 True" ] \
  || fail "Money should add up and compare by value"
[ "$("$PYTHON" -c 'from cafe.loyalty import LoyaltyCard; print(LoyaltyCard("C42", stamps=3) == LoyaltyCard("C42", stamps=5))')" = "True" ] \
  || fail "a LoyaltyCard should be known by its number"
pass "Money and Quantity are value objects; Order and LoyaltyCard are entities"

# Lesson 5: before, an Order's contents can change behind its back; after, the aggregate refuses.
at lesson-5-start
out="$("$PYTHON" -c "
from cafe.ordering import Till
order = Till().place_order('C42', ['latte', 'croissant'])
order.menu_items.append('latte')
print(order.menu_items, order.total)")"
[ "$out" = "['latte', 'croissant', 'latte'] £5.80" ] || fail "lesson-5-start should let the total go wrong ($out)"
at lesson-5-done
out="$("$PYTHON" -c "
from cafe.ordering import MENU, Till
order = Till().place_order('C42', ['latte'])
order.add('croissant', MENU['croissant'])" 2>&1 || true)"
echo "$out" | grep -q "OrderError: Order 1 has been placed, so it can't be changed" || fail "a placed Order should refuse changes ($out)"
cafe order latte latte croissant --customer C42 | grep -q "^Order 1 for C42: 2 × Latte, 1 × Croissant$" || fail "lines should merge"
pass "the Order aggregate keeps its rules"

# Lesson 6: a repository keeps Orders; a domain service plans whole packs.
at lesson-6-done
cafe order latte croissant --customer C42 | grep -q "^Purchase Order raised: 2 × box of 12 croissants$" || fail "restocking should buy 2 boxes"
pass "Orders are kept in a repository; restocking plans whole packs"

# Lesson 7: Ordering publishes OrderPlaced; Loyalty and Supplies react.
at lesson-7-done
cafe order latte croissant --customer C42 \
  | grep -q "^Event: OrderPlaced(order_number=1, customer='C42', menu_items=(('latte', 1), ('croissant', 1)), drinks=1, total_pence=580)$" \
  || fail "lesson-7-done should publish OrderPlaced"
[ -z "$(git grep -n -e loyalty -e supplies -- cafe/ordering)" ] || fail "Ordering should not mention Loyalty or Supplies"
pass "OrderPlaced is published, and Ordering doesn't know who listens"

# Lesson 8: adapters outside the hexagon; Orders kept in a JSON file between runs.
at lesson-8-done
cafe order latte --customer C42 --store json | grep -q "^Order 1 for C42" || fail "first JSON Order should be 1"
cafe order tea --customer C7 --store json | grep -q "^Order 2 for C7" || fail "second JSON Order should be 2"
[ -f orders.json ] || fail "orders.json should be written"
[ "$(git status --porcelain)" = "" ] || fail "orders.json should be ignored by Git"
at json-in-the-domain
out="$(pytest_q || true)"
echo "$out" | grep -q "cafe/ordering/till.py:3 imports json" || fail "json-in-the-domain should fail on the json import ($out)"
echo "$out" | grep -q "^2 failed, 44 passed" || fail "only the two hexagon tests should fail ($out)"
pass "ports and adapters, and a domain that reaches outside is caught"

# Lesson 9: SupplyCo's words leak into Supplies; the ACL keeps them out.
at lesson-9-start
cafe order latte croissant --customer C42 | grep -q "^Purchase Order raised: 2 × box of 12 croissants (SupplyCo PO_NO SC0041001, RC A)$" \
  || fail "lesson-9-start should show SupplyCo's words"
[ -n "$(git grep -n -e TL_SUBMIT -e qty_cs -- cafe/supplies)" ] || fail "lesson-9-start Supplies should call TL_SUBMIT"
at lesson-9-done
cafe order latte croissant --customer C42 | grep -q "^Purchase Order raised: 2 × box of 12 croissants (SC0041001, confirmed)$" \
  || fail "lesson-9-done should show a Confirmation"
[ -z "$(git grep -n -i -e qty_cs -e prd_cde -e tl_submit -e supplyco -- cafe/supplies cafe/ordering cafe/loyalty cafe/shared)" ] \
  || fail "SupplyCo's words should stay outside the domain"
pass "the Anti-Corruption Layer keeps SupplyCo's words out of Supplies"

# Lesson 10: the tea stall needs no model.
at lesson-10-done
[ "$("$PYTHON" -m tea_stall 3)" = "3 cups of tea: £6.30. Tea bags left: 77" ] || fail "the tea stall should sell 3 teas"
[ -f SUBDOMAINS.md ] || fail "SUBDOMAINS.md is missing"
pass "the tea stall sells tea with one function"

# Running again refuses to overwrite, unless --force.
cd "$WORK"
if bash "$SCRIPT" >/dev/null 2>&1; then fail "it should refuse to overwrite an existing folder"; fi
bash "$SCRIPT" --force >/dev/null || fail "--force should recreate the folder"
bash "$SCRIPT" "$WORK/custom place" >/dev/null || fail "a folder with a space in its name should work"
[ -d "$WORK/custom place/.git" ] || fail "custom folder not created"
pass "re-runs, --force and custom folders work"

echo "✓ all DDD practice repo checks passed on $(uname -s) with $(git --version) and $("$PYTHON" --version)"
