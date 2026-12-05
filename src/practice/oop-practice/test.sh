#!/usr/bin/env bash
# Tests src/practice/oop-practice/setup.sh: every exercise the Object-Oriented Programming Lessons rely on must work.
# Usage: bash src/practice/oop-practice/test.sh   (needs Python 3.12+ with the packages in requirements.txt: pytest and mypy;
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
pytest_q() { "$PYTHON" -m pytest -q -p no:cacheprovider --tb=short "$@"; }
mypy() { "$PYTHON" -m mypy --no-incremental "$@"; }
cafe() { COLUMNS=80 "$PYTHON" -m cafe "$@" 2>&1 || true; }
example() { "$PYTHON" -m "examples.$1" 2>&1 || true; }
# passed N — the tests pass, and there are exactly N of them.
passed() {
  local out
  out="$(pytest_q)" || fail "tests fail at $(git describe --tags --exact-match 2>/dev/null || git rev-parse --short HEAD)"
  echo "$out" | grep -q "^$1 passed" || fail "expected $1 passing tests, got: $(echo "$out" | tail -n 1)"
}

bash "$SCRIPT" >/dev/null
cd learn-oop-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10; do
  for end in start done; do
    git rev-parse --verify --quiet "lesson-$n-$end" >/dev/null || fail "tag lesson-$n-$end is missing"
  done
done
for n in 2 3 4 5 6 7 9; do
  [ "$(git rev-parse "lesson-$n-start")" = "$(git rev-parse "lesson-$((n - 1))-done")" ] \
    || fail "lesson-$n-start should be the same commit as lesson-$((n - 1))-done"
done
# Lessons 8 and 10 start one commit later: the drinks hierarchy, and the classes nobody needed.
for n in 8 10; do
  [ "$(git rev-parse "lesson-$n-start^")" = "$(git rev-parse "lesson-$((n - 1))-done")" ] \
    || fail "lesson-$n-start should be one commit after lesson-$((n - 1))-done"
done
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should end at lesson-10-done"
[ "$(git rev-list --count main)" = 13 ] || fail "main should have 13 commits"
pass "tags created"

# Identical history on every platform (fixed dates and identity).
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-12-01T09:01" ] \
  || fail "first commit has the wrong author or date"
pass "commits have fixed authors and dates"

# The tests stay green at every step, and the receipt never changes: only how the code is organised.
expected="$(printf '%s\n' "LEARN CAFE" "Latte x2           £6.40" "Scone x1           £2.50" \
  "Total              £8.90" "VAT included       £1.48")"
voucher="$(printf '%s\n' "LEARN CAFE" "Latte x1           £3.20" "Gift card x1      £10.00" \
  "Total             £13.20" "VAT included       £0.53" "Loyalty voucher   -£3.00" "Paid by card      £10.20")"
for ref in $(git tag --list 'lesson-*'); do
  at "$ref"
  pytest_q >/dev/null || fail "tests fail at $ref"
  [ "$(cafe latte=2 scone)" = "$expected" ] || fail "the receipt changed at $ref"
  [ "$(cafe latte gift-card --pay voucher)" = "$voucher" ] || fail "the gift card or voucher changed at $ref"
done
pass "tests pass, and the receipts are the same, at every tag"

# mypy checks the till from Lesson 7 on, in strict mode, set in pyproject.toml.
for ref in lesson-7-done lesson-8-start lesson-8-done lesson-9-done lesson-10-start lesson-10-done; do
  at "$ref"
  mypy | grep -q "^Success: no issues found in" || fail "mypy fails at $ref"
done
at lesson-7-start
[ ! -f pyproject.toml ] || fail "lesson-7-start should have no pyproject.toml"
pass "mypy passes at lesson-7-done and every tag after it"

# Lesson 1: procedural, 15 tests, and three risks the dictionaries hide.
at lesson-1-start
passed 15
[ "$(git grep -c '\["kind"\]' -- cafe | tr '\n' ' ')" = "cafe/orders.py:3 cafe/receipts.py:3 " ] \
  || fail "lesson-1-start should use [\"kind\"] on 6 lines in 2 files"
[ "$(example dictionaries_are_risky)" = "$(printf '%s\n' "1. A typo in a key: KeyError('prise')" \
  "2. The total for -2 lattes: -640" "3. The menu's latte now costs: 0")" ] || fail "lesson 1's example changed"
grep -q "^class " cafe/*.py && fail "lesson-1-start should have no classes"
at lesson-1-done
[ -f NOTES.md ] || fail "lesson-1-done should have NOTES.md"
pass "Lesson 1: procedural and green, with three risks to find"

# Lesson 2: MenuItem replaces the menu dictionaries; the shared class attribute trap.
at lesson-2-done
passed 16
grep -q "^class MenuItem:" cafe/menu.py || fail "lesson-2-done should have MenuItem"
[ "$(git grep -c '\["kind"\]' -- cafe | wc -l | tr -d ' ')" = 0 ] || fail "lesson-2-done should not use [\"kind\"]"
[ "$(example class_attributes)" = "$(printf '%s\n' "Milk: oat and whole" "Size: regular and regular" \
  "Extras on the second cup: ['syrup']" "Extras on the second better cup: []")" ] || fail "lesson 2's example changed"
pass "Lesson 2: MenuItem objects, and the shared-list trap"

# Lesson 3: an Order class with instance, class and static methods.
at lesson-3-done
passed 18
grep -q "^class Order:" cafe/orders.py || fail "lesson-3-done should have Order"
grep -q "@classmethod" cafe/orders.py || fail "lesson-3-done should have a classmethod"
grep -q "@staticmethod" cafe/orders.py || fail "lesson-3-done should have a staticmethod"
"$PYTHON" -c 'from cafe.orders import Order; print(Order.parse_word("latte=2"))' | grep -qx "('latte', 2)" \
  || fail "Order.parse_word should split latte=2"
pass "Lesson 3: Order's methods"

# Lesson 4: guarded invariants, private lines, and merged lines.
at lesson-4-start
[ "$(cafe latte=0 | sed -n 2p)" = "Latte x0           £0.00" ] \
  || fail "lesson-4-start should accept latte=0"
"$PYTHON" -c 'from cafe.menu import find_item; find_item("latte").price = -50; print(find_item("latte").price)' \
  | grep -qx -- "-50" || fail "lesson-4-start should accept a negative price"
at lesson-4-done
passed 23
[ "$(cafe latte=0 | tail -n 1)" = "python -m cafe: error: latte=0: order at least 1" ] || fail "lesson-4-done should refuse latte=0"
{ "$PYTHON" -c 'from cafe.menu import find_item; find_item("latte").price = -50' 2>&1 || true; } \
  | grep -q "ValueError: a price can't be negative: -50" || fail "lesson-4-done should refuse a negative price"
[ "$(cafe latte latte | sed -n 2p)" = "Latte x2           £6.40" ] || fail "lesson-4-done should merge two lattes"
[ "$(example private_names)" = "$(printf '%s\n' "One underscore still works from outside: {'latte': 1}" \
  "So does this: 5000" "Two underscores: 'Till' object has no attribute '__pin'" "But the mangled name works: 1234")" ] \
  || fail "lesson 4's example changed"
pass "Lesson 4: prices and quantities are guarded"

# Lesson 5: Drink and Food subclasses, the MRO, and a type() chain left for Lesson 6.
at lesson-5-done
passed 28
grep -q "^class Drink(MenuItem):" cafe/menu.py || fail "lesson-5-done should have Drink"
grep -q "^class Food(MenuItem):" cafe/menu.py || fail "lesson-5-done should have Food"
"$PYTHON" -c 'from cafe.menu import Drink; print(Drink.__mro__)' \
  | grep -qx "(<class 'cafe.menu.Drink'>, <class 'cafe.menu.MenuItem'>, <class 'object'>)" || fail "Drink's MRO changed"
[ "$(git grep -c 'type(item) == ' -- cafe | tr '\n' ' ')" = "cafe/orders.py:2 cafe/receipts.py:2 " ] \
  || fail "lesson-5-done should leave a type() chain in orders.py and receipts.py"
pass "Lesson 5: Drink and Food inherit from MenuItem"

# Lesson 6: polymorphism replaces the chain; a gift card and a donation are duck-typed.
at lesson-6-done
passed 30
git grep -q -e 'type(item)' -e 'isinstance' -- cafe && fail "lesson-6-done should have no type checks"
grep -q "^class GiftCard:" cafe/menu.py || fail "lesson-6-done should have GiftCard, which isn't a MenuItem"
[ "$(example duck_typing | sed -n 3p)" = "Donation x1        £1.00" ] || fail "lesson 6's example changed"
pass "Lesson 6: one call, many types"

# Lesson 7: a Protocol and an ABC, checked by mypy.
at lesson-7-done
passed 32
[ "$(mypy | tail -n 1)" = "Success: no issues found in 7 source files" ] || fail "mypy should pass at lesson-7-done"
out="$(mypy examples/protocol_check.py || true)"
echo "$out" | grep -q '^examples/protocol_check.py:21: error: Argument 1 to "add" of "Order" has incompatible type "Biscuit"; expected "Sellable"  \[arg-type\]$' \
  || fail "mypy should find the Biscuit that doesn't fit Sellable ($out)"
echo "$out" | grep -q "^examples/protocol_check.py:21: note:     vat_in$" || fail "mypy should name vat_in"
example protocol_check | grep -q "AttributeError: 'Biscuit' object has no attribute 'vat_in'" \
  || fail "the Biscuit should fail when it runs"
[ "$(example abstract_classes)" = "$(printf '%s\n' \
  "Can't instantiate abstract class PaymentMethod without an implementation for abstract method 'pay'" \
  "Can't instantiate abstract class Cheque without an implementation for abstract method 'pay'")" ] \
  || fail "lesson 7's abstract class example changed"
[ "$(cafe latte --pay cheque | tail -n 1)" = "python -m cafe: error: 'cheque' isn't a way to pay: use card, cash or voucher" ] \
  || fail "lesson-7-done should refuse --pay cheque"
pass "Lesson 7: mypy checks the Protocol, and an ABC can't be made"

# Lesson 8: a class for every mix, then a drink that has a milk and extras.
at lesson-8-start
passed 36
[ "$(grep -c '^class ' cafe/menu.py)" = 12 ] || fail "lesson-8-start should have 12 classes in menu.py"
[ "$(cafe oat-extra-shot-latte | sed -n 2p)" = "Latte with oat milk and an extra shot x1 £4.20" ] \
  || fail "lesson-8-start should sell an oat-extra-shot-latte"
at lesson-8-done
passed 40
[ "$(grep -c '^class ' cafe/menu.py)" = 6 ] || fail "lesson-8-done should have 6 classes in menu.py"
[ "$(cafe latte+oat+shot cappuccino+shot tea+soya+syrup=2)" = "$(printf '%s\n' "LEARN CAFE" \
  "Latte with oat milk, extra shot x1 £4.20" "Cappuccino with extra shot x1 £3.70" \
  "Tea with soya milk, vanilla syrup x2 £6.20" "Total             £14.10" "VAT included       £2.35")" ] \
  || fail "lesson-8-done's drinks with options changed"
[ "$(cafe latte+oat latte+oat | grep -c '^Latte with oat milk x1')" = 2 ] \
  || fail "lesson-8-done should still print two lines for two equal drinks"
[ "$(cafe scone+oat | tail -n 1)" = "python -m cafe: error: only drinks have options, and scone isn't a drink" ] \
  || fail "lesson-8-done should refuse scone+oat"
pass "Lesson 8: composition instead of a class for every mix"

# Lesson 9: frozen dataclasses, equality, hashing and sorting.
at lesson-9-done
passed 45
[ "$(cafe --menu)" = "$(printf '%s\n' "MENU" "Tea                £2.20" "Scone              £2.50" \
  "Cappuccino         £3.10" "Latte              £3.20" "Toastie            £4.50")" ] || fail "the menu changed"
[ "$(cafe latte+oat latte+oat | sed -n 2p)" = "Latte with oat milk x2 £7.20" ] \
  || fail "lesson-9-done should merge two equal drinks"
[ "$(example special_methods)" = "$(printf '%s\n' "Milk(name='oat', price=40)" "oat milk" \
  "Equal: True Same object: False" \
  "Cheapest first: [Milk(name='whole', price=0), Milk(name='oat', price=40), Milk(name='soya', price=40)]" \
  "In a set: 1")" ] || fail "lesson 9's special methods example changed"
[ "$(example identity_and_equality)" = "$(printf '%s\n' "first == second: True" "first is second: False" \
  "Look up with an equal drink: on the board" "Change a frozen drink: cannot assign to field 'price'" \
  "A list as a key: cannot use 'list' as a dict key (unhashable type: 'list')")" ] \
  || fail "lesson 9's identity example changed"
example dataclass_fields | grep -q "^A list as a default: mutable default <class 'list'> for field cups is not allowed: use default_factory$" \
  || fail "lesson 9's field() example changed"
pass "Lesson 9: special methods and frozen dataclasses"

# Lesson 10: two classes that should be functions, and the review.
at lesson-10-start
passed 45
grep -q "^class PriceFormatter(Formatter):" cafe/formatting.py || fail "lesson-10-start should have PriceFormatter"
grep -q "^class ReceiptPrinter:" cafe/receipts.py || fail "lesson-10-start should have ReceiptPrinter"
at lesson-10-done
passed 45
git grep -q -e PriceFormatter -e ReceiptPrinter -- cafe tests && fail "lesson-10-done should have no PriceFormatter or ReceiptPrinter"
grep -q "^def format_price(pence: int) -> str:" cafe/formatting.py || fail "lesson-10-done should have format_price"
[ -f REVIEW.md ] || fail "lesson-10-done should have REVIEW.md"
pass "Lesson 10: simpler again, with a review"

# --force replaces an existing repository; without it, setup.sh refuses.
cd "$WORK"
if bash "$SCRIPT" >/dev/null 2>&1; then fail "setup.sh should refuse to overwrite"; fi
bash "$SCRIPT" --force >/dev/null || fail "setup.sh --force should rebuild"
pass "setup.sh refuses to overwrite, and --force rebuilds"

echo "All checks passed."
