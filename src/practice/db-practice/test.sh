#!/usr/bin/env bash
# Tests src/practice/db-practice/setup.sh: every exercise the Databases & Data Modelling Lessons rely on must work.
# Usage: bash src/practice/db-practice/test.sh   (needs Python 3.12+ with pytest from requirements.txt; set PYTHON to choose the
# interpreter). CI runs it on Linux and macOS. The one timing check only asks that an index makes a query at least
# 10 times faster (it's about 100 times), so it passes on a slow or busy computer too.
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
# at REF — check out REF with a clean working tree (the databases, which Git ignores, are deleted too).
at() {
  git checkout --quiet -- .
  git switch --quiet --detach "$1"
  git clean --quiet -fdx --exclude=.venv
}
pytest_q() { "$PYTHON" -m pytest -q -p no:cacheprovider --tb=line "$@"; }
sql() { "$PYTHON" -m sqlite3 "$@" 2>&1; }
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
# same WHAT EXPECTED ACTUAL — the output is exactly what README.md (and the Lessons) quote.
same() {
  [ "$2" = "$3" ] || fail "$1: expected
$2
got
$3"
}
# ns ARGS… — runs `python -m timeit ARGS…` and prints the best time per loop in nanoseconds.
ns() {
  local out
  out="$("$PYTHON" -m timeit "$@" 2>&1)" || fail "python -m timeit $* failed ($out)"
  echo "$out" | awk '/per loop/ {
    u = $(NF - 2); m = (u == "nsec") ? 1 : (u == "usec") ? 1e3 : (u == "msec") ? 1e6 : 1e9
    printf "%.1f\n", $(NF - 3) * m }'
}
# plan DB SQL — the steps of EXPLAIN QUERY PLAN, one per line, without the numbers SQLite versions disagree on.
plan() { "$PYTHON" -c 'import sqlite3, sys
for row in sqlite3.connect(sys.argv[1]).execute("EXPLAIN QUERY PLAN " + sys.argv[2]): print(row[3])' "$1" "$2"; }

bash "$SCRIPT" >/dev/null
cd learn-db-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10; do
  git rev-parse --verify --quiet "lesson-$n-start" >/dev/null || fail "tag lesson-$n-start is missing"
  if [ "$n" -gt 1 ]; then
    git rev-parse --verify --quiet "lesson-$n-done" >/dev/null || fail "tag lesson-$n-done is missing"
  fi
  if [ "$n" -gt 2 ]; then
    [ "$(git rev-parse "lesson-$n-start")" = "$(git rev-parse "lesson-$((n - 1))-done")" ] \
      || fail "lesson-$n-start should be the same commit as lesson-$((n - 1))-done"
  fi
done
[ "$(git rev-parse lesson-2-start)" = "$(git rev-parse lesson-1-start)" ] || fail "Lesson 1 changes no code"
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should end at lesson-10-done"
pass "tags created"

# Identical history on every platform (fixed dates and identity).
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-04-27T09:01" ] \
  || fail "first commit has the wrong author or date"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' main)" = "Learn Practice <practice@learn.invalid> 2026-04-27T09:10" ] \
  || fail "last commit has the wrong author or date"
pass "commits have fixed authors and dates"

# Plain Python and raw SQL: only pytest and its own dependencies are installed, every one pinned, and no ORM.
at lesson-1-start
[ "$(grep -v '^#' requirements.txt)" = "pytest==9.2.0
iniconfig==2.3.1
packaging==26.4
pluggy==1.7.0
Pygments==2.21.0" ] || fail "requirements.txt should pin pytest and its dependencies only"
for ref in lesson-1-start main; do
  at "$ref"
  if git grep -hE '^[[:space:]]*(import|from) ' -- 'cafe/*.py' \
    | grep -vE '^[[:space:]]*(import|from) (cafe|argparse|csv|datetime|json|random|re|shutil|sqlite3|sys|tempfile|pathlib)([ .]|$)'; then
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

# Each Lesson's new tests fail on its starting code, where the work is still to do.
red 2 test_keys.py
red 3 test_allergens.py
red 4 test_reports.py
red 5 test_sheet.py
red 6 test_indexes.py
red 7 test_transactions.py
red 8 test_lost_update.py
red 9 test_loyalty_points.py
red 10 test_documents.py test_kv.py
at lesson-4-start
out="$("$PYTHON" -c 'from cafe.reports import menu; menu(None, "food")' 2>&1 || true)"
echo "$out" | grep -q '^NotImplementedError: Lesson 4 builds this: see README.md$' || fail "an unwritten query should say which Lesson writes it ($out)"
pass "each Lesson's new tests fail at its start"

# Lesson 1: two tills lose an order in a file but not in the database; a first query.
at lesson-1-start
same "build" "Built cafe.db: 8 customers, 12 menu items, 27 orders, 46 order lines." "$("$PYTHON" -m cafe.build)"
same "two tills and a file" "The orders file has 27 orders.
Till 1 opens the file and reads 27 orders.
Till 2 opens the file and reads 27 orders.
Till 1 adds order 28 (Priya Shah: 1 Latte) and saves the file.
Till 2 adds order 28 (Sam Lee: 1 Croissant) and saves the file.
The file now has 28 orders, not 29. Priya's Latte is gone, and nothing said so." "$("$PYTHON" -m cafe.files)"
same "two tills and a database" "The database has 27 orders. Till 1 and Till 2 both connect to it.
Till 1 adds order 28 (Priya Shah: 1 Latte).
Till 2 adds order 29 (Sam Lee: 1 Croissant).
The database now has 29 orders. The database numbered them, so both are kept." "$("$PYTHON" -m cafe.files --database)"
[ "$(git status --porcelain)" = "" ] || fail "the file demo should leave files/orders.csv alone"
same "Lattes sold, in Python" "11" "$("$PYTHON" -c "from cafe.files import sold; print(sold('Latte'))")"
same "Lattes sold, in SQL" "(11,)" "$(sql cafe.db "SELECT sum(quantity) FROM order_lines JOIN menu_items ON menu_items.id = order_lines.menu_item_id WHERE name = 'Latte'")"
same "first query" "('Croissant', 250)
('Blueberry Muffin', 275)
('Cheese Toastie', 450)
('Brownie', 300)" "$(sql cafe.db "SELECT name, price_pence FROM menu_items WHERE category = 'food'")"
same "the orders file" "47 order_id,placed_at,customer_name,customer_email,item,category,price_pence,quantity" \
  "$(grep -c '' files/orders.csv) $(head -1 files/orders.csv)"
pass "Lesson 1: the file loses an order, the database keeps both, and a first query"

# Lesson 2: constraints reject bad rows; foreign keys only once they're turned on.
at lesson-2-start
"$PYTHON" -m cafe.build >/dev/null
insert_99="INSERT INTO orders (customer_id, placed_at) VALUES (99, '2026-04-27 08:00')"
same "the sqlite3 shell doesn't check foreign keys" "" "$(sql cafe.db "$insert_99")"
same "an order for nobody" "(28, 99, '2026-04-27 08:00')" "$(sql cafe.db "SELECT * FROM orders WHERE customer_id = 99")"
out="$(printf 'PRAGMA foreign_keys = ON;\n%s;\n' "$insert_99" | sql cafe.db || true)"
echo "$out" | grep -q 'IntegrityError (SQLITE_CONSTRAINT_FOREIGNKEY): FOREIGN KEY constraint failed' || fail "PRAGMA foreign_keys = ON should reject it ($out)"
same "UNIQUE" "IntegrityError (SQLITE_CONSTRAINT_UNIQUE): UNIQUE constraint failed: customers.email" \
  "$(sql cafe.db "INSERT INTO customers (name, email) VALUES ('Priya Patel', 'priya@example.com')")"
same "NOT NULL" "IntegrityError (SQLITE_CONSTRAINT_NOTNULL): NOT NULL constraint failed: customers.name" \
  "$(sql cafe.db "INSERT INTO customers (email) VALUES ('ana@example.com')")"
same "CHECK" "IntegrityError (SQLITE_CONSTRAINT_CHECK): CHECK constraint failed: price_pence > 0" \
  "$(sql cafe.db "INSERT INTO menu_items (name, category, price_pence) VALUES ('Tap Water', 'drink', 0)")"
same "PRIMARY KEY" "IntegrityError (SQLITE_CONSTRAINT_PRIMARYKEY): UNIQUE constraint failed: customers.id" \
  "$(sql cafe.db "INSERT INTO customers (id, name, email) VALUES (1, 'Ana Silva', 'ana@example.com')")"
out="$(sql cafe.db "INSERT INTO order_lines VALUES (1, 2, 'two', 250)" || true)"
case "$out" in
  "IntegrityError ("*"): cannot store TEXT value in INTEGER column order_lines.quantity") ;;
  *) fail "STRICT should reject text in an INTEGER column ($out)" ;;
esac
py_insert="from cafe.db import connect; connect().execute(\"$insert_99\"); print('saved')"
same "connect() at lesson-2-start" "saved" "$("$PYTHON" -c "$py_insert")"
at lesson-2-done
"$PYTHON" -m cafe.build >/dev/null
out="$("$PYTHON" -c "$py_insert" 2>&1 || true)"
echo "$out" | tail -1 | grep -q '^sqlite3.IntegrityError: FOREIGN KEY constraint failed$' || fail "connect() should turn foreign keys on ($out)"
pass "Lesson 2: NOT NULL, UNIQUE, CHECK and STRICT reject bad rows; foreign keys once they're on"

# Lesson 3: allergens through the join table.
at lesson-3-done
"$PYTHON" -m cafe.build >/dev/null
same "Brownie allergens" "('eggs',)
('gluten',)
('milk',)
('nuts',)" "$(sql cafe.db "SELECT allergens.name FROM menu_items JOIN menu_item_allergens ON menu_item_allergens.menu_item_id = menu_items.id JOIN allergens ON allergens.id = menu_item_allergens.allergen_id WHERE menu_items.name = 'Brownie' ORDER BY allergens.name")"
grep -q '^erDiagram$' docs/model.md || fail "docs/model.md should hold the ER diagram"
pass "Lesson 3: a many-to-many relationship through a join table, and an ER diagram"

# Lesson 4: the café's questions in SQL.
at lesson-4-done
"$PYTHON" -m cafe.build >/dev/null
same "best-selling drink" "('Latte', 9)" "$("$PYTHON" -c "from cafe.db import connect; from cafe.reports import best_selling_drink; print(best_selling_drink(connect(), '2026-04-20'))")"
pass "Lesson 4: the best-selling drink this week is the Latte"

# Lesson 5: the wide spreadsheet table, then normalised.
at lesson-5-start
same "sheet" "Made sheet.db: order_sheet has 46 rows." "$("$PYTHON" -m cafe.sheet)"
same "emails repeated" "('alex@example.com', 8)
('chris@example.com', 7)
('jo@example.com', 7)
('mia@example.com', 6)
('priya@example.com', 9)
('sam@example.com', 4)
('tom@example.com', 5)" "$(sql sheet.db "SELECT customer_email, count(*) FROM order_sheet GROUP BY customer_email ORDER BY customer_email")"
at lesson-5-done
same "normalised" "Made sheet.db: order_sheet has 46 rows.
  customers    7 rows
  menu_items   11 rows
  orders       27 rows
  order_lines  46 rows" "$("$PYTHON" -m cafe.sheet --normalise)"
pass "Lesson 5: 46 repetitive rows become 7 customers, 11 menu items, 27 orders and 46 order lines"

# Lesson 6: a full table scan, then an index; column order matters; the index costs space.
at lesson-6-start
same "big" "Built big.db: 2,008 customers, 12 menu items, 100,027 orders, 200,002 order lines." "$("$PYTHON" -m cafe.build --big)"
query="SELECT id, placed_at FROM orders WHERE customer_id = 42 ORDER BY placed_at DESC"
same "first of customer 42's orders" "(92045, '2026-03-26 23:11')" "$(sql big.db "$query" | head -1)"
same "customer 42's orders" "(47,)" "$(sql big.db "SELECT count(*) FROM orders WHERE customer_id = 42")"
same "plan without an index" "SCAN orders
USE TEMP B-TREE FOR ORDER BY" "$(plan big.db "$query")"
slow="$(ns -s "import sqlite3; db = sqlite3.connect('big.db')" "db.execute('$query').fetchall()")"
size_before="$(wc -c <big.db)"
sql big.db "CREATE INDEX orders_by_time ON orders (placed_at, customer_id)" >/dev/null
same "plan with the columns the wrong way round" "SCAN orders USING COVERING INDEX orders_by_time" "$(plan big.db "$query")"
sql big.db "DROP INDEX orders_by_time" >/dev/null
sql big.db "CREATE INDEX orders_by_customer_only ON orders (customer_id)" >/dev/null
same "plan with an index on customer_id only" "SEARCH orders USING INDEX orders_by_customer_only (customer_id=?)
USE TEMP B-TREE FOR ORDER BY" "$(plan big.db "$query")"
sql big.db "DROP INDEX orders_by_customer_only" >/dev/null
sql big.db "VACUUM" >/dev/null
sql big.db "CREATE INDEX orders_by_customer ON orders (customer_id, placed_at)" >/dev/null
same "plan with the index" "SEARCH orders USING COVERING INDEX orders_by_customer (customer_id=?)" "$(plan big.db "$query")"
fast="$(ns -s "import sqlite3; db = sqlite3.connect('big.db')" "db.execute('$query').fetchall()")"
awk -v f="$fast" -v s="$slow" 'BEGIN { exit !(f > 0 && s / f >= 10) }' || fail "the index should make the query 10x faster (${slow}ns, then ${fast}ns)"
[ "$(wc -c <big.db)" -gt "$size_before" ] || fail "the index should make big.db bigger"
same "unique email" "SEARCH customers USING INDEX sqlite_autoindex_customers_1 (email=?)" \
  "$(plan big.db "SELECT * FROM customers WHERE email = 'priya@example.com'")"
same "primary key column order" "SCAN order_lines USING COVERING INDEX sqlite_autoindex_order_lines_1" \
  "$(plan big.db "SELECT count(*) FROM order_lines WHERE menu_item_id = 3")"
at lesson-6-done
"$PYTHON" -m cafe.build >/dev/null
same "the migration adds the index" "SEARCH orders USING COVERING INDEX orders_by_customer (customer_id=?)" "$(plan cafe.db "$query")"
pass "Lesson 6: SCAN, then SEARCH using the index, at least 10x faster, in a bigger file"

# Lesson 7: without a transaction a failure leaves half an order behind; with one, nothing.
place=("$PYTHON" -m cafe.orders 1 Latte=1 Brownie=11 --at "2026-04-27 08:00")
at lesson-7-start
"$PYTHON" -m cafe.build >/dev/null
same "out of stock" "Could not place the order: CHECK constraint failed: on_hand >= 0" "$("${place[@]}" 2>&1 || true)"
same "half an order" "(28, 1, '2026-04-27 08:00')" "$(sql cafe.db "SELECT * FROM orders WHERE id > 27")"
same "half an order's lines" "(28, 3, 1, 280)
(28, 12, 11, 300)" "$(sql cafe.db "SELECT * FROM order_lines WHERE order_id > 27")"
same "half the stock" "(3, 199)
(12, 10)" "$(sql cafe.db "SELECT * FROM stock WHERE menu_item_id IN (3, 12)")"
at lesson-7-done
"$PYTHON" -m cafe.build >/dev/null
same "out of stock" "Could not place the order: CHECK constraint failed: on_hand >= 0" "$("${place[@]}" 2>&1 || true)"
same "no half order" "(0,)" "$(sql cafe.db "SELECT count(*) FROM orders WHERE id > 27")"
same "stock untouched" "(3, 200)
(12, 10)" "$(sql cafe.db "SELECT * FROM stock WHERE menu_item_id IN (3, 12)")"
same "an order that fits" "Placed order 28: 880 pence." "$("$PYTHON" -m cafe.orders 1 Latte=1 Brownie=2 --at "2026-04-27 08:00")"
pass "Lesson 7: a failure half-way leaves no half-done order"

# Lesson 8: two tills, one count: a lost update, then two ways to stop it.
at lesson-8-start
same "lost update" "Brownies in stock: 10
Till 1 reads the count: 10
Till 2 reads the count: 10
Till 1 sells one and writes 9
Till 2 sells one and writes 9
Brownies in stock: 9. Two were sold, so it should be 8: Till 1's sale is lost." "$("$PYTHON" -m cafe.two_tills)"
same "atomic" "Brownies in stock: 10
Till 1 runs UPDATE stock SET on_hand = on_hand - 1 WHERE menu_item_id = 12
Till 2 runs UPDATE stock SET on_hand = on_hand - 1 WHERE menu_item_id = 12
Brownies in stock: 8. Two were sold and both count." "$("$PYTHON" -m cafe.two_tills --atomic)"
same "immediate" "Brownies in stock: 10
Till 1: BEGIN IMMEDIATE
Till 1 reads the count: 10
Till 2: BEGIN IMMEDIATE fails with 'database is locked', so Till 2 waits
Till 1 sells one, writes 9 and commits
Till 2: BEGIN IMMEDIATE (it works now)
Till 2 reads the count: 9
Till 2 sells one, writes 8 and commits
Brownies in stock: 8. Two were sold and both count." "$("$PYTHON" -m cafe.two_tills --immediate)"
pass "Lesson 8: a lost update, then an atomic UPDATE and BEGIN IMMEDIATE"

# Lesson 9: a database built before migration 004 is brought up to date, keeping its data.
at lesson-9-start
"$PYTHON" -m cafe.build >/dev/null
git switch --quiet --detach lesson-9-done # Git ignores cafe.db, so it stays as it was
same "status" "001_create_tables.sql               applied
002_allergens.sql                   applied
003_index_orders_by_customer.sql    applied
004_add_loyalty_points.sql          pending" "$("$PYTHON" -m cafe.migrate --status)"
same "migrate" "Applied 004_add_loyalty_points.sql
cafe.db is up to date, at version 4." "$("$PYTHON" -m cafe.migrate)"
same "migrate again" "cafe.db is up to date, at version 4." "$("$PYTHON" -m cafe.migrate)"
same "data kept" "('Priya Shah', 0)
('Sam Lee', 0)" "$(sql cafe.db "SELECT name, loyalty_points FROM customers WHERE id <= 2")"
same "schema_migrations" "(1, '001_create_tables.sql')
(2, '002_allergens.sql')
(3, '003_index_orders_by_customer.sql')
(4, '004_add_loyalty_points.sql')" "$(sql cafe.db "SELECT * FROM schema_migrations")"
pass "Lesson 9: migration 004 runs once, and the data is kept"

# Lesson 10: orders as JSON documents, queried with SQLite's JSON functions; a key-value store.
at lesson-10-done
"$PYTHON" -m cafe.build >/dev/null
same "copy" "Copied 27 orders into order_documents." "$("$PYTHON" -m cafe.documents)"
same "a document" "('{\"id\": 1, \"placed_at\": \"2026-04-13 08:05\", \"customer\": {\"name\": \"Priya Shah\", \"email\": \"priya@example.com\"}, \"lines\": [{\"item\": \"Latte\", \"quantity\": 1, \"price_pence\": 280}, {\"item\": \"Croissant\", \"quantity\": 1, \"price_pence\": 250}]}',)" \
  "$(sql cafe.db "SELECT body FROM order_documents WHERE id = 1")"
same "inside a document" "(1, 'Priya Shah')
(2, 'Sam Lee')
(3, 'Alex Morgan')" "$(sql cafe.db "SELECT id, body ->> '\$.customer.name' FROM order_documents WHERE id <= 3")"
same "json_each" "(6,)
(8,)
(16,)
(23,)" "$(sql cafe.db "SELECT order_documents.id FROM order_documents, json_each(order_documents.body, '\$.lines') AS line WHERE line.value ->> '\$.item' = 'Brownie'")"
same "key-value" "{'Latte': 2} ['basket:till-1']" "$("$PYTHON" -c "from cafe.kv import KeyValueStore
baskets = KeyValueStore()
baskets.put('basket:till-1', {'Latte': 2})
print(baskets.get('basket:till-1'), baskets.keys('basket:'))")"
pass "Lesson 10: orders as JSON documents, and baskets in a key-value store"

echo "All Databases & Data Modelling practice repository checks passed."
