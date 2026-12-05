# Data Structures & Algorithms practice repository

The Data Structures & Algorithms Course's Lessons use a small **Practice Repository**: the Learn Café's everyday
problems in plain Python 3 (PRD §10.27): the order queue at the counter, looking items up on the menu, the loyalty
club and its leaderboard, receipts, and the delivery-route map. Each Lesson builds a small version of a data
structure by hand, in `cafe/handmade/`, to show how it works, then swaps in Python's built-in one (`list`, `dict`,
`set`, `collections.deque`, `heapq` or `bisect`) and times the two with `python -m timeit`.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/dsa-practice/setup.sh            # creates ./learn-dsa-practice
bash learn/src/practice/dsa-practice/setup.sh --force    # start again from scratch
cd learn-dsa-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt             # pytest and its own dependencies, every version pinned
python -m pytest
git switch --create lesson-3 lesson-3-start
```

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer and Python 3.12 or newer, and never changes
your global Git settings. The café's code uses only the standard library; `pytest` runs the tests. Every commit has
a fixed author and date, so commit ids are the same on every computer and Lessons can quote them. Every sample the
timings use comes from `cafe/samples.py`, with fixed random seeds, so it's the same data everywhere: the times
themselves depend on the computer, but which of two commands is faster doesn't.

Anything a later Lesson builds is a stub that says so, for example
`NotImplementedError: Lesson 5 builds this: see README.md`.

| Lesson                          | At `lesson-N-start`                                                                                           | At `lesson-N-done`                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| 1 Why Data Structures Matter    | `LoyaltyClub.members` is a `list`, so `is_member` checks every card                                           | `members` is a `set`: the same check, about 2,000x faster                                   |
| 2 Big-O in Plain English        | `repeat_customers` compares every order with every other: O(n²)                                               | one pass, counting with a `dict`: O(n)                                                      |
| 3 Lists & Arrays                | `cafe/handmade/dynamic_array.py` is a stub                                                                    | `DynamicArray`: doubles its capacity when full, counts its `copies`; `insert` shuffles      |
| 4 Dictionaries, Sets & Hashing  | `hash_table.py` is a stub; `find_item` scans the menu `list`                                                  | `HashTable` with `simple_hash`, 8 buckets and collisions; `MENU_BY_NAME` `dict`             |
| 5 Stacks & Queues               | `stack.py`, `linked_queue.py` and `RushQueue` are stubs; `OrderQueue` uses `list.pop(0)`                      | linked `Stack` and `LinkedQueue`; `OrderQueue` uses a `deque`; `RushQueue` uses `heapq`     |
| 6 Recursion                     | `count_items`, `item_names` and `depth` recurse; `count_items_loop` is a stub                                 | `count_items_loop`: a loop with its own stack, with no recursion limit                      |
| 7 Searching & Sorting           | `find_receipt` is a linear search; `find_receipt_fast`, `receipts_by_customer` and `insertion_sort` are stubs | `bisect` binary search, a stable `sorted(key=...)`, and `insertion_sort` by hand            |
| 8 Trees                         | `menu_node.py` and `loyalty_tree.py` are stubs                                                                | `MenuNode` (walk, find, outline) and `LoyaltyTree`, a binary search tree                    |
| 9 Graphs                        | `DELIVERY_MAP` is an adjacency list; `fewest_stops`, `can_reach` and `fastest_route` are stubs                | breadth-first and depth-first search, and Dijkstra's algorithm with `heapq`                 |
| 10 Choosing the Right Structure | `daily_report` uses a `list` for everything                                                                   | a `set`, a `Counter` and `heapq.nlargest`: the same report, about 25x faster; `CHOOSING.md` |

Start a Lesson with, for example, `git switch --create lesson-3 lesson-3-start`. Each `lesson-N-start` is the same
commit as `lesson-(N-1)-done`, and `main` is the same commit as `lesson-10-done`. Each Lesson's new tests are in its
`lesson-N-done`: `git checkout lesson-3-done -- tests/test_dynamic_array.py` brings them in to work against.

## The café

| File                | What it is                                                                                                                 |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `cafe/menu.py`      | the menu, as a tree (`MENU_TREE`) and a flat `list` (`MENU`, 22 items), and `find_item(name)`                              |
| `cafe/menu_tree.py` | walking the menu tree with recursion                                                                                       |
| `cafe/orders.py`    | `Order`, the `OrderQueue` at the counter, `RushQueue`, and `repeat_customers`                                              |
| `cafe/till.py`      | the till, whose undo button uses a `list` as a stack                                                                       |
| `cafe/loyalty.py`   | `LoyaltyClub`: members (cards `LC-00000` upwards), points and the leaderboard                                              |
| `cafe/receipts.py`  | `Receipt`s in the order printed, and finding one by number                                                                 |
| `cafe/routes.py`    | the delivery map (`STREETS`, `DELIVERY_MAP`) and finding routes on it                                                      |
| `cafe/report.py`    | the end-of-day report                                                                                                      |
| `cafe/samples.py`   | the same sample data every time: `member_cards`, `orders`, `totals`, `receipts`, `loyalty_points`, `grid_map`, `deep_menu` |
| `cafe/handmade/`    | `dynamic_array`, `hash_table`, `stack`, `linked_queue`, `insertion_sort`, `menu_node`, `loyalty_tree`                      |

The delivery map is 10 stops. From the Café, the route with the fewest stops to Riverside is Café, Park, Market,
Riverside (12 minutes), but the fastest is Café, Library, School, Hospital, Riverside (11 minutes). Lighthouse and
Old Mill are across the river, joined only to each other.

## Every Lesson's commands

These are the commands the Lessons run, at the tag shown. The times are from one run with Python 3.15 to show the
size of the difference; yours will differ, but the faster command is always the same one. `test.sh` checks each.

### Lesson 1: Why Data Structures Matter (`lesson-1-start`, then `lesson-1-done`)

```sh
python -m timeit -s "from cafe.samples import member_cards; cards = member_cards(10_000)" "'LC-09999' in cards"
# 5000 loops, best of 5: 50.9 usec per loop        a list: checks all 10,000 cards
python -m timeit -s "from cafe.samples import member_cards; cards = set(member_cards(10_000))" "'LC-09999' in cards"
# 20000000 loops, best of 5: 9.89 nsec per loop    a set: goes straight to it
python -m timeit -s "from cafe.loyalty import LoyaltyClub; club = LoyaltyClub.with_members(10_000)" "club.is_member('LC-09999')"
# lesson-1-start: 5000 loops, best of 5: 49.7 usec per loop
# lesson-1-done:  10000000 loops, best of 5: 21.3 nsec per loop
```

### Lesson 2: Big-O in Plain English (`lesson-2-start`, then `lesson-2-done`)

Predict, then measure: run each at 10,000 and again at 20,000 (or 1,000 and 2,000 for the O(n²) one).

```sh
# O(1): a set           about the same at 20,000 (10.5 nsec)
python -m timeit -s "from cafe.samples import member_cards; cards = set(member_cards(10_000))" "'LC-09999' in cards"
python -m timeit -s "from cafe.samples import member_cards; cards = set(member_cards(20_000))" "'LC-19999' in cards"
# O(log n): bisect      about the same at 20,000 (81.1 then 80.1 nsec)
python -m timeit -s "import bisect; from cafe.samples import member_cards; cards = member_cards(10_000)" "bisect.bisect_left(cards, 'LC-09999')"
python -m timeit -s "import bisect; from cafe.samples import member_cards; cards = member_cards(20_000)" "bisect.bisect_left(cards, 'LC-19999')"
# O(n): a list          twice as long at 20,000 (50.9 then 105 usec)
python -m timeit -s "from cafe.samples import member_cards; cards = member_cards(10_000)" "'LC-09999' in cards"
python -m timeit -s "from cafe.samples import member_cards; cards = member_cards(20_000)" "'LC-19999' in cards"
# O(n log n): sorted    a bit more than twice (364 then 972 usec)
python -m timeit -s "from cafe.samples import totals; day = totals(10_000)" "sorted(day)"
python -m timeit -s "from cafe.samples import totals; day = totals(20_000)" "sorted(day)"
# O(n²): repeat_customers at lesson-2-start, about four times (6.82 then 32.1 msec);
# at lesson-2-done it's O(n), about twice (46.8 then 92 usec)
python -m timeit -s "from cafe.orders import repeat_customers; from cafe.samples import orders; day = orders(1_000)" "repeat_customers(day)"
python -m timeit -s "from cafe.orders import repeat_customers; from cafe.samples import orders; day = orders(2_000)" "repeat_customers(day)"
# Best case against worst case: the first card is found at once (10.3 nsec), the last after 10,000 checks
python -m timeit -s "from cafe.samples import member_cards; cards = member_cards(10_000)" "'LC-00000' in cards"
# Space as well as time: the set is quicker but over 6 times bigger (in bytes)
python -c "import sys; from cafe.samples import member_cards; cards = member_cards(10_000); print(sys.getsizeof(cards), sys.getsizeof(set(cards)))"
# 85176 524504
```

### Lesson 3: Lists & Arrays (`lesson-3-start`, then `lesson-3-done`)

```sh
python -c "from cafe.handmade.dynamic_array import DynamicArray
orders = DynamicArray()
for n in range(9):
    orders.append(n)
    print(len(orders), orders.capacity, orders.copies)"
# 1 1 0 / 2 2 1 / 3 4 3 / 4 4 3 / 5 8 7 / 6 8 7 / 7 8 7 / 8 8 7 / 9 16 15 (one line each)
python -m timeit -s "from cafe.handmade.dynamic_array import DynamicArray; orders = DynamicArray()" "orders.append(1); orders.pop()"
# 5000000 loops, best of 5: 63 nsec per loop       built by hand
python -m timeit -s "orders = []" "orders.append(1); orders.pop()"
# 20000000 loops, best of 5: 15.7 nsec per loop    Python's list, written in C
python -m timeit -s "orders = list(range(100_000))" "orders.append(0); orders.pop()"
# 20000000 loops, best of 5: 12.2 nsec per loop    the end of a list: quick
python -m timeit -s "orders = list(range(100_000))" "orders.insert(0, 0); orders.pop(0)"
# 10000 loops, best of 5: 29.6 usec per loop       the front: every item shuffles along
python -m timeit -s "orders = list(range(100_000))" "orders[50_000]"
# 50000000 loops, best of 5: 6.02 nsec per loop    indexing: O(1)
python -m timeit -s "orders = list(range(100_000))" "orders[:10]"
# 10000000 loops, best of 5: 26.2 nsec per loop    a slice copies only what it takes: O(k)
python -m timeit -s "orders = list(range(100_000))" "orders[:]"
# 2000 loops, best of 5: 107 usec per loop         a slice of everything copies everything: O(n)
```

At `lesson-3-done`, `DynamicArray` with 1,000 appends has capacity 1024 and has made 1023 copies; one
`insert(0, "rush")` then makes 1,000 more (2023).

### Lesson 4: Dictionaries, Sets & Hashing (`lesson-4-start`, then `lesson-4-done`)

```sh
python -m timeit -s "from cafe.menu import find_item" "find_item('Brownie')"
# lesson-4-start: 2000000 loops, best of 5: 153 nsec per loop    scans the 22-item list
# lesson-4-done:  10000000 loops, best of 5: 22.2 nsec per loop  MENU_BY_NAME.get
python -m timeit -s "from cafe.handmade.hash_table import HashTable; from cafe.menu import MENU; table = HashTable()" -s "for item in MENU: table.put(item.name, item)" "table.get('Brownie')"
# 1000000 loops, best of 5: 374 nsec per loop      built by hand
python -m timeit -s "from cafe.menu import MENU_BY_NAME" "MENU_BY_NAME.get('Brownie')"
# 20000000 loops, best of 5: 12.7 nsec per loop    Python's dict
python -c "from cafe.handmade.hash_table import HashTable, simple_hash; from cafe.menu import MENU
table = HashTable()
for item in MENU: table.put(item.name, item.price)
print(simple_hash('Latte'), table.bucket_of('Latte'), table.bucket_sizes())"
# 73192496 0 [1, 2, 6, 4, 2, 2, 2, 3]              22 items in 8 buckets: collisions
python -c "hash(['Latte'])"
# TypeError: unhashable type: 'list'                (a tuple works: hash(('Latte', 'Croissant')))
```

`simple_hash` uses the café's own formula for strings, so buckets are the same on every computer (Python's own
`hash()` of a string changes every time Python starts).

### Lesson 5: Stacks & Queues (`lesson-5-start`, then `lesson-5-done`)

```sh
python -m timeit -s "from cafe.orders import OrderQueue; from cafe.samples import orders; queue = OrderQueue()" -s "for order in orders(100_000): queue.add(order)" "queue.add(queue.next_order())"
# lesson-5-start: 20000 loops, best of 5: 14.9 usec per loop     list.pop(0) shuffles 100,000 orders along
# lesson-5-done:  5000000 loops, best of 5: 47.1 nsec per loop   deque.popleft
python -m timeit -s "from cafe.samples import orders; queue = orders(100_000)" "queue.append(queue.pop(0))"
# 20000 loops, best of 5: 15 usec per loop
python -m timeit -s "from collections import deque; from cafe.samples import orders; queue = deque(orders(100_000))" "queue.append(queue.popleft())"
# 20000000 loops, best of 5: 18.9 nsec per loop
python -m timeit -s "from cafe.handmade.stack import Stack; cups = Stack()" "cups.push(1); cups.pop()"
# 5000000 loops, best of 5: 98 nsec per loop       built by hand
python -m timeit -s "cups = []" "cups.append(1); cups.pop()"
# 20000000 loops, best of 5: 17.2 nsec per loop    a list is Python's stack
python -m timeit -s "from cafe.handmade.linked_queue import LinkedQueue; counter = LinkedQueue()" "counter.enqueue(1); counter.dequeue()"
# 2000000 loops, best of 5: 119 nsec per loop      built by hand
python -m timeit -s "from collections import deque; counter = deque()" "counter.append(1); counter.popleft()"
# 20000000 loops, best of 5: 17.9 nsec per loop    deque
python -m timeit -s "import heapq; from cafe.samples import totals; waiting = totals(10_000); heapq.heapify(waiting)" "heapq.heappush(waiting, heapq.heappop(waiting))"
# 2000000 loops, best of 5: 161 nsec per loop      a heap: the smallest is always first
python -m timeit -s "from cafe.samples import totals; waiting = totals(10_000)" "first = min(waiting); waiting.remove(first); waiting.append(first)"
# 2000 loops, best of 5: 178 usec per loop         min() checks all 10,000
```

`RushQueue` (at `lesson-5-done`) takes orders 1, 2 (rush), 3, 4 (rush) out as 2, 4, 1, 3.

### Lesson 6: Recursion (`lesson-6-start`, then `lesson-6-done`)

No timing race here: the loop's win is depth, not speed.

```sh
python -c "from cafe.menu import MENU_TREE; from cafe.menu_tree import count_items, depth; print(count_items(MENU_TREE), depth(MENU_TREE))"
# 22 3
python -c "import sys; print(sys.getrecursionlimit())"
# 1000
python -c "from cafe.menu_tree import count_items; from cafe.samples import deep_menu; print(count_items(deep_menu(900)))"
# 1
python -c "from cafe.menu_tree import count_items; from cafe.samples import deep_menu; print(count_items(deep_menu(2_000)))"
# RecursionError: maximum recursion depth exceeded
python -c "from cafe.menu_tree import count_items_loop; from cafe.samples import deep_menu; print(count_items_loop(deep_menu(2_000)))"
# lesson-6-start: NotImplementedError: Lesson 6 builds this: see README.md
# lesson-6-done:  1
```

### Lesson 7: Searching & Sorting (`lesson-7-start`, then `lesson-7-done`)

```sh
python -m timeit -s "from cafe.receipts import find_receipt; from cafe.samples import receipts; printed = receipts(100_000); last = printed[-1].number" "find_receipt(printed, last)"
# 500 loops, best of 5: 784 usec per loop          linear search: checks all 100,000
python -m timeit -s "from cafe.receipts import find_receipt_fast; from cafe.samples import receipts; printed = receipts(100_000); last = printed[-1].number" "find_receipt_fast(printed, last)"
# 500000 loops, best of 5: 444 nsec per loop       bisect: about 17 halvings
python -m timeit -s "from cafe.handmade.insertion_sort import insertion_sort; from cafe.samples import totals; day = totals(1_000)" "insertion_sort(day)"
# 20 loops, best of 5: 11.6 msec per loop          built by hand: O(n²)
python -m timeit -s "from cafe.samples import totals; day = totals(1_000)" "sorted(day)"
# 10000 loops, best of 5: 25.6 usec per loop       sorted: O(n log n), in C
```

The last of 100,000 sample receipts is `Receipt(number=201282, customer='C05056', total=410)`. Stability:
`receipts_by_customer` sorts by customer and keeps each customer's receipts in the order they were printed.

### Lesson 8: Trees (`lesson-8-start`, then `lesson-8-done`)

```sh
python -c "from cafe.handmade.menu_node import MenuNode; from cafe.menu import MENU_TREE; print(MenuNode.from_dict('Menu', MENU_TREE).find('Tea').outline())"
# Tea / English Breakfast 2.20 / Earl Grey 2.30 / Green Tea 2.30 / Peppermint 2.20 (one line each, indented)
python -c "from cafe.handmade.loyalty_tree import LoyaltyTree; from cafe.samples import loyalty_points; print(LoyaltyTree.from_pairs(loyalty_points(1_000)).find(9_990), LoyaltyTree.from_pairs(loyalty_points(1_000, in_order=True)).find(9_990))"
# ('LC-00480', 7) ('LC-00999', 1000)               (card, nodes looked at): bushy, then one long line
python -m timeit -s "from cafe.handmade.loyalty_tree import LoyaltyTree; from cafe.samples import loyalty_points; tree = LoyaltyTree.from_pairs(loyalty_points(1_000))" "tree.find(9_990)"
# 2000000 loops, best of 5: 165 nsec per loop      balanced (22 levels high)
python -m timeit -s "from cafe.handmade.loyalty_tree import LoyaltyTree; from cafe.samples import loyalty_points; tree = LoyaltyTree.from_pairs(loyalty_points(1_000, in_order=True))" "tree.find(9_990)"
# 10000 loops, best of 5: 21.6 usec per loop       unbalanced (1,000 levels high): no better than a list
python -m timeit -s "import bisect; points = list(range(0, 10_000, 10))" "bisect.bisect_left(points, 9_990)"
# 5000000 loops, best of 5: 53.6 nsec per loop     the built-in way: bisect on a sorted list
```

### Lesson 9: Graphs (`lesson-9-start`, then `lesson-9-done`)

```sh
python -c "from cafe.routes import DELIVERY_MAP; print(DELIVERY_MAP['Café'])"
# [('Park', 3), ('Library', 4), ('Station', 9)]
python -c "from cafe.routes import DELIVERY_MAP, fewest_stops; print(fewest_stops(DELIVERY_MAP, 'Café', 'Riverside'))"
# ['Café', 'Park', 'Market', 'Riverside']
python -c "from cafe.routes import DELIVERY_MAP, can_reach; print(can_reach(DELIVERY_MAP, 'Café', 'Old Mill'))"
# False
python -c "from cafe.routes import DELIVERY_MAP, fastest_route; print(fastest_route(DELIVERY_MAP, 'Café', 'Riverside'))"
# (11, ['Café', 'Library', 'School', 'Hospital', 'Riverside'])
python -m timeit -s "from cafe.routes import fastest_route; from cafe.samples import grid_map; town = grid_map(30)" "fastest_route(town, (0, 0), (29, 29))"
# 500 loops, best of 5: 770 usec per loop          Dijkstra with heapq, on a 30 x 30 town
python -m timeit -s "from cafe.routes import fastest_route_without_heap; from cafe.samples import grid_map; town = grid_map(30)" "fastest_route_without_heap(town, (0, 0), (29, 29))"
# 20 loops, best of 5: 10.8 msec per loop          checking all 900 stops for the next one
```

At `lesson-9-start` each search raises `NotImplementedError: Lesson 9 builds this: see README.md`.

### Lesson 10: Choosing the Right Structure (`lesson-10-start`, then `lesson-10-done`)

```sh
python -c "from cafe.report import daily_report; from cafe.samples import orders; print(daily_report(orders(2_000)))"
# {'orders': 2000, 'customers': 853, 'best_sellers': [('Green Tea', 209), ('Orange Juice', 205), ('Cinnamon Bun', 204)]}
python -m timeit -s "from cafe.report import daily_report; from cafe.samples import orders; day = orders(2_000)" "daily_report(day)"
# lesson-10-start: 50 loops, best of 5: 5.06 msec per loop
# lesson-10-done:  1000 loops, best of 5: 212 usec per loop    same answer
```

`lesson-10-done` adds `CHOOSING.md`, a decision guide from "what do I need to do fastest?" to the structure.

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it: `01-start`
is the café before any Lesson, and every later folder holds only the files that change (plus `_remove.txt`, listing
any files to delete, if a Lesson ever needs one). [`test.sh`](test.sh) checks every exercise the Lessons rely on: the
tags and fixed dates, only the standard library and pinned `pytest`, the tests pass at every tag, each Lesson's new
tests fail on its starting code, every `python -m timeit` comparison above points the right way by a safe margin,
and the outputs quoted above. CI runs it on Linux and macOS. The Terminal Labs in the Course show output from this
repository, so if you change a snapshot, run the Labs' commands again and update their output.
