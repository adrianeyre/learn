#!/usr/bin/env bash
# Tests src/practice/dsa-practice/setup.sh: every exercise the Data Structures & Algorithms Lessons rely on must work.
# Usage: bash src/practice/dsa-practice/test.sh   (needs Python 3.12+ with pytest from requirements.txt; set PYTHON to choose the
# interpreter). CI runs it on Linux and macOS. The timing checks only ask which of two commands is faster, by a
# safe margin, so they pass on a slow or busy computer too.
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
  git checkout --quiet -- .
  git switch --quiet --detach "$1"
  git clean --quiet -fdx --exclude=.venv
}
pytest_q() { "$PYTHON" -m pytest -q -p no:cacheprovider --tb=line "$@"; }
# red N FILE… — lesson-N-done's tests in FILE fail on lesson-N-start's code: the Lesson really has work to do.
red() {
  local n="$1" file out
  shift
  for file in "$@"; do
    at "lesson-$n-start"
    git checkout --quiet "lesson-$n-done" -- "tests/$file"
    if out="$(pytest_q "tests/$file" 2>&1)"; then fail "lesson-$n-done's tests/$file should fail at lesson-$n-start ($out)"; fi
    git reset --quiet --hard
  done
}
# ns ARGS… — runs `python -m timeit ARGS…` and prints the best time per loop in nanoseconds.
ns() {
  local out
  out="$("$PYTHON" -m timeit "$@" 2>&1)" || fail "python -m timeit $* failed ($out)"
  echo "$out" | awk '/per loop/ {
    u = $(NF - 2); m = (u == "nsec") ? 1 : (u == "usec") ? 1e3 : (u == "msec") ? 1e6 : 1e9
    printf "%.1f\n", $(NF - 3) * m }'
}
# faster FAST SLOW TIMES WHAT — FAST nanoseconds is at least TIMES times quicker than SLOW.
faster() {
  awk -v f="$1" -v s="$2" -v t="$3" 'BEGIN { exit !(f > 0 && s / f >= t) }' \
    || fail "$4: expected at least ${3}x faster, got ${1}ns against ${2}ns"
}
# grows SMALL BIG LOW HIGH WHAT — doubling the input multiplied the time by between LOW and HIGH.
grows() {
  awk -v a="$1" -v b="$2" -v lo="$3" -v hi="$4" 'BEGIN { r = b / a; exit !(r >= lo && r <= hi) }' \
    || fail "$5: doubling the input should multiply the time by $3 to $4, got ${1}ns then ${2}ns"
}

bash "$SCRIPT" >/dev/null
cd learn-dsa-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10; do
  for end in start done; do
    git rev-parse --verify --quiet "lesson-$n-$end" >/dev/null || fail "tag lesson-$n-$end is missing"
  done
  if [ "$n" -gt 1 ]; then
    [ "$(git rev-parse "lesson-$n-start")" = "$(git rev-parse "lesson-$((n - 1))-done")" ] \
      || fail "lesson-$n-start should be the same commit as lesson-$((n - 1))-done"
  fi
done
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should end at lesson-10-done"
pass "tags created"

# Identical history on every platform (fixed dates and identity).
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-04-20T09:01" ] \
  || fail "first commit has the wrong author or date"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' main)" = "Learn Practice <practice@learn.invalid> 2026-04-20T09:11" ] \
  || fail "last commit has the wrong author or date"
pass "commits have fixed authors and dates"

# Plain Python: only pytest and its own dependencies are installed, every one pinned.
at lesson-1-start
[ "$(grep -v '^#' requirements.txt)" = "pytest==9.2.0
iniconfig==2.3.1
packaging==26.4
pluggy==1.7.0
Pygments==2.21.0" ] || fail "requirements.txt should pin pytest and its dependencies only"
for ref in lesson-1-start main; do
  at "$ref"
  if git grep -hE '^[[:space:]]*(import|from) ' -- 'cafe/*.py' \
    | grep -vE '^[[:space:]]*(import|from) (cafe|bisect|collections|dataclasses|heapq|random)([ .]|$)'; then
    fail "the café should only import the standard library at $ref"
  fi
done
pass "standard library plus pinned pytest only"

# Every Lesson's starting and finishing point has passing tests.
for ref in $(git tag --list 'lesson-*-start' 'lesson-*-done'); do
  at "$ref"
  out="$(pytest_q 2>&1)" || fail "tests fail at $ref ($out)"
done
pass "tests pass at every lesson-N-start and lesson-N-done"

# Each Lesson's new tests fail on its starting code, where the structure is still to be built.
red 1 test_loyalty.py
red 3 test_dynamic_array.py
red 4 test_hash_table.py test_menu.py
red 5 test_stack.py test_linked_queue.py test_orders.py
red 6 test_menu_tree.py
red 7 test_receipts.py test_insertion_sort.py
red 8 test_menu_node.py test_loyalty_tree.py
red 9 test_routes.py
at lesson-3-start
out="$("$PYTHON" -c 'from cafe.handmade.dynamic_array import DynamicArray; DynamicArray()' 2>&1 || true)"
echo "$out" | grep -q '^NotImplementedError: Lesson 3 builds this: see README.md$' || fail "an unbuilt structure should say which Lesson builds it ($out)"
pass "each Lesson's new tests fail at its start"

# Lesson 1: the same membership check, fast or slow only because of the structure.
cards_list=(-s "from cafe.samples import member_cards; cards = member_cards(10_000)" "'LC-09999' in cards")
cards_set=(-s "from cafe.samples import member_cards; cards = set(member_cards(10_000))" "'LC-09999' in cards")
is_member=(-s "from cafe.loyalty import LoyaltyClub; club = LoyaltyClub.with_members(10_000)" "club.is_member('LC-09999')")
at lesson-1-start
list_ns="$(ns "${cards_list[@]}")"
set_ns="$(ns "${cards_set[@]}")"
faster "$set_ns" "$list_ns" 20 "a set should find a card faster than a list"
before="$(ns "${is_member[@]}")"
at lesson-1-done
after="$(ns "${is_member[@]}")"
faster "$after" "$before" 20 "is_member should be faster once members are a set"
pass "Lesson 1: a card is found 20x faster in a set than in a list"

# Lesson 2: doubling the input doubles O(n), quadruples O(n²), and hardly changes O(1) or O(log n).
at lesson-2-start
list_20k="$(ns -s "from cafe.samples import member_cards; cards = member_cards(20_000)" "'LC-19999' in cards")"
set_20k="$(ns -s "from cafe.samples import member_cards; cards = set(member_cards(20_000))" "'LC-19999' in cards")"
list_10k="$(ns "${cards_list[@]}")"
set_10k="$(ns "${cards_set[@]}")"
best="$(ns -s "from cafe.samples import member_cards; cards = member_cards(10_000)" "'LC-00000' in cards")"
grows "$list_10k" "$list_20k" 1.3 3 "O(n): 'in' on a list"
grows "$set_10k" "$set_20k" 0.5 1.6 "O(1): 'in' on a set"
faster "$best" "$list_10k" 20 "the best case (the first card) should be faster than the worst (the last)"
bisect_10k="$(ns -s "import bisect; from cafe.samples import member_cards; cards = member_cards(10_000)" "bisect.bisect_left(cards, 'LC-09999')")"
bisect_20k="$(ns -s "import bisect; from cafe.samples import member_cards; cards = member_cards(20_000)" "bisect.bisect_left(cards, 'LC-19999')")"
grows "$bisect_10k" "$bisect_20k" 0.5 1.6 "O(log n): bisect on a sorted list"
sort_10k="$(ns -s "from cafe.samples import totals; day = totals(10_000)" "sorted(day)")"
sort_20k="$(ns -s "from cafe.samples import totals; day = totals(20_000)" "sorted(day)")"
grows "$sort_10k" "$sort_20k" 1.5 4 "O(n log n): sorted"
repeats() { ns -s "from cafe.orders import repeat_customers; from cafe.samples import orders; day = orders($1)" "repeat_customers(day)"; }
grows "$(repeats 1_000)" "$(repeats 2_000)" 3 8 "O(n²): repeat_customers at lesson-2-start"
[ "$("$PYTHON" -c "import sys; from cafe.samples import member_cards; cards = member_cards(10_000); print(sys.getsizeof(cards) < sys.getsizeof(set(cards)))")" = True ] \
  || fail "a set should take more memory than a list of the same cards"
at lesson-2-done
grows "$(repeats 1_000)" "$(repeats 2_000)" 1.3 3 "O(n): repeat_customers at lesson-2-done"
pass "Lesson 2: O(1), O(log n), O(n), O(n log n) and O(n²) grow as they should"

# Lesson 3: the hand-built dynamic array, then list; appending is quick, inserting at the front isn't.
at lesson-3-done
faster "$(ns -s "orders = []" "orders.append(1); orders.pop()")" \
  "$(ns -s "from cafe.handmade.dynamic_array import DynamicArray; orders = DynamicArray()" "orders.append(1); orders.pop()")" \
  2 "list should beat the hand-built DynamicArray"
faster "$(ns -s "orders = list(range(100_000))" "orders.append(0); orders.pop()")" \
  "$(ns -s "orders = list(range(100_000))" "orders.insert(0, 0); orders.pop(0)")" \
  100 "appending should beat inserting at the front of 100,000 orders"
faster "$(ns -s "orders = list(range(100_000))" "orders[50_000]")" "$(ns -s "orders = list(range(100_000))" "orders[:]")" \
  100 "indexing should beat copying the whole list with a slice"
[ "$("$PYTHON" -c "from cafe.handmade.dynamic_array import DynamicArray
orders = DynamicArray()
for n in range(1_000): orders.append(n)
print(orders.capacity, orders.copies)
orders.insert(0, 'rush')
print(orders.copies)")" = "1024 1023
2023" ] || fail "the dynamic array's copies should show appends are cheap and front inserts aren't"
pass "Lesson 3: list beats the hand-built array, and the front of a list is slow"

# Lesson 4: the hand-built hash table, then a dict for the menu.
find_brownie=(-s "from cafe.menu import find_item" "find_item('Brownie')")
at lesson-4-start
before="$(ns "${find_brownie[@]}")"
at lesson-4-done
after="$(ns "${find_brownie[@]}")"
faster "$after" "$before" 3 "find_item should be faster with a dict"
faster "$(ns -s "from cafe.menu import MENU_BY_NAME" "MENU_BY_NAME.get('Brownie')")" \
  "$(ns -s "from cafe.handmade.hash_table import HashTable; from cafe.menu import MENU; table = HashTable()" \
    -s "for item in MENU: table.put(item.name, item)" "table.get('Brownie')")" \
  5 "dict should beat the hand-built HashTable"
[ "$("$PYTHON" -c "from cafe.handmade.hash_table import HashTable; from cafe.menu import MENU
table = HashTable()
for item in MENU: table.put(item.name, item.price)
print(table.bucket_sizes())")" = "[1, 2, 6, 4, 2, 2, 2, 3]" ] || fail "the menu's buckets should be the same on every computer"
out="$("$PYTHON" -c "hash(['Latte'])" 2>&1 || true)"
echo "$out" | grep -q "^TypeError: unhashable type: 'list'$" || fail "a list should be unhashable ($out)"
pass "Lesson 4: dict beats a list scan and the hand-built hash table"

# Lesson 5: the hand-built stack and queue, then list and deque; heapq for rush orders.
queue_next=(-s "from cafe.orders import OrderQueue; from cafe.samples import orders; queue = OrderQueue()"
  -s "for order in orders(100_000): queue.add(order)" "queue.add(queue.next_order())")
at lesson-5-start
before="$(ns "${queue_next[@]}")"
at lesson-5-done
after="$(ns "${queue_next[@]}")"
faster "$after" "$before" 20 "OrderQueue should be faster with a deque"
faster "$(ns -s "from collections import deque; from cafe.samples import orders; queue = deque(orders(100_000))" "queue.append(queue.popleft())")" \
  "$(ns -s "from cafe.samples import orders; queue = orders(100_000)" "queue.append(queue.pop(0))")" \
  20 "deque.popleft should beat list.pop(0)"
faster "$(ns -s "cups = []" "cups.append(1); cups.pop()")" "$(ns -s "from cafe.handmade.stack import Stack; cups = Stack()" "cups.push(1); cups.pop()")" \
  2 "list should beat the hand-built Stack"
faster "$(ns -s "from collections import deque; counter = deque()" "counter.append(1); counter.popleft()")" \
  "$(ns -s "from cafe.handmade.linked_queue import LinkedQueue; counter = LinkedQueue()" "counter.enqueue(1); counter.dequeue()")" \
  2 "deque should beat the hand-built LinkedQueue"
faster "$(ns -s "import heapq; from cafe.samples import totals; waiting = totals(10_000); heapq.heapify(waiting)" "heapq.heappush(waiting, heapq.heappop(waiting))")" \
  "$(ns -s "from cafe.samples import totals; waiting = totals(10_000)" "first = min(waiting); waiting.remove(first); waiting.append(first)")" \
  20 "heapq should beat finding the smallest with min()"
pass "Lesson 5: list and deque beat the hand-built stack and queue, and heapq beats min()"

# Lesson 6: recursion hits the limit on a very deep menu; the loop doesn't.
at lesson-6-done
[ "$("$PYTHON" -c "import sys; print(sys.getrecursionlimit())")" = 1000 ] || fail "the recursion limit should be 1000"
[ "$("$PYTHON" -c "from cafe.menu import MENU_TREE; from cafe.menu_tree import count_items; print(count_items(MENU_TREE))")" = 22 ] \
  || fail "count_items should count 22 items"
[ "$("$PYTHON" -c "from cafe.menu_tree import count_items; from cafe.samples import deep_menu; print(count_items(deep_menu(900)))")" = 1 ] \
  || fail "count_items should manage 900 levels"
out="$("$PYTHON" -c "from cafe.menu_tree import count_items; from cafe.samples import deep_menu; print(count_items(deep_menu(2_000)))" 2>&1 || true)"
echo "$out" | grep -q '^RecursionError: maximum recursion depth exceeded' || fail "count_items should hit the recursion limit at 2,000 levels ($out)"
[ "$("$PYTHON" -c "from cafe.menu_tree import count_items_loop; from cafe.samples import deep_menu; print(count_items_loop(deep_menu(2_000)))")" = 1 ] \
  || fail "count_items_loop should manage 2,000 levels"
pass "Lesson 6: recursion stops at the limit, and the loop doesn't"

# Lesson 7: binary search with bisect beats linear search; sorted beats insertion sort.
at lesson-7-done
receipts_setup="from cafe.samples import receipts; printed = receipts(100_000); last = printed[-1].number"
faster "$(ns -s "from cafe.receipts import find_receipt_fast; $receipts_setup" "find_receipt_fast(printed, last)")" \
  "$(ns -s "from cafe.receipts import find_receipt; $receipts_setup" "find_receipt(printed, last)")" \
  100 "binary search should beat linear search through 100,000 receipts"
faster "$(ns -s "from cafe.samples import totals; day = totals(1_000)" "sorted(day)")" \
  "$(ns -s "from cafe.handmade.insertion_sort import insertion_sort; from cafe.samples import totals; day = totals(1_000)" "insertion_sort(day)")" \
  20 "sorted should beat the hand-built insertion sort"
pass "Lesson 7: bisect beats a linear search, and sorted beats insertion sort"

# Lesson 8: a bushy binary search tree beats one long line, and bisect beats both.
at lesson-8-done
tree_setup="from cafe.handmade.loyalty_tree import LoyaltyTree; from cafe.samples import loyalty_points"
balanced="$(ns -s "$tree_setup; tree = LoyaltyTree.from_pairs(loyalty_points(1_000))" "tree.find(9_990)")"
skewed="$(ns -s "$tree_setup; tree = LoyaltyTree.from_pairs(loyalty_points(1_000, in_order=True))" "tree.find(9_990)")"
faster "$balanced" "$skewed" 20 "a balanced tree should beat an unbalanced one"
faster "$(ns -s "import bisect; points = list(range(0, 10_000, 10))" "bisect.bisect_left(points, 9_990)")" "$balanced" \
  1.5 "bisect on a sorted list should beat the hand-built tree"
[ "$("$PYTHON" -c "$tree_setup
print(LoyaltyTree.from_pairs(loyalty_points(1_000)).height(), LoyaltyTree.from_pairs(loyalty_points(1_000, in_order=True)).height())")" = "22 1000" ] \
  || fail "the trees should be 22 and 1000 levels high"
pass "Lesson 8: an unbalanced tree is as slow as a list"

# Lesson 9: breadth-first search for fewest stops, depth-first for reachability, and a heap for the fastest route.
at lesson-9-done
[ "$("$PYTHON" -c "from cafe.routes import DELIVERY_MAP, fewest_stops, fastest_route, can_reach
print(fewest_stops(DELIVERY_MAP, 'Café', 'Riverside'))
print(fastest_route(DELIVERY_MAP, 'Café', 'Riverside'))
print(can_reach(DELIVERY_MAP, 'Café', 'Old Mill'))")" = "['Café', 'Park', 'Market', 'Riverside']
(11, ['Café', 'Library', 'School', 'Hospital', 'Riverside'])
False" ] || fail "the delivery routes should be the ones the Lesson shows"
faster "$(ns -s "from cafe.routes import fastest_route; from cafe.samples import grid_map; town = grid_map(30)" "fastest_route(town, (0, 0), (29, 29))")" \
  "$(ns -s "from cafe.routes import fastest_route_without_heap; from cafe.samples import grid_map; town = grid_map(30)" "fastest_route_without_heap(town, (0, 0), (29, 29))")" \
  4 "Dijkstra with heapq should beat checking every stop"
pass "Lesson 9: routes found, and heapq makes the fastest route quicker to find"

# Lesson 10: the daily report gives the same answer, much faster, with the right structures.
report=(-s "from cafe.report import daily_report; from cafe.samples import orders; day = orders(2_000)" "daily_report(day)")
report_out() { "$PYTHON" -c "from cafe.report import daily_report; from cafe.samples import orders; print(daily_report(orders(2_000)))"; }
at lesson-10-start
[ ! -e CHOOSING.md ] || fail "CHOOSING.md should be written in Lesson 10"
before="$(ns "${report[@]}")"
answer="$(report_out)"
at lesson-10-done
after="$(ns "${report[@]}")"
[ "$(report_out)" = "$answer" ] || fail "the daily report should give the same answer at lesson-10-done"
faster "$after" "$before" 5 "the daily report should be faster with a set, Counter and heapq"
grep -q '^# Choosing the right structure$' CHOOSING.md || fail "CHOOSING.md should hold the decision guide"
pass "Lesson 10: the same daily report, faster, and a decision guide"

echo "All Data Structures & Algorithms practice repository checks passed."
