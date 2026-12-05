#!/usr/bin/env bash
# Tests src/practice/sql-practice/setup.sh: builds the café's database from scratch, starts it in Docker Compose and checks every
# exercise the SQL & PostgreSQL Lessons rely on, then removes it again.
# Usage: bash src/practice/sql-practice/test.sh   (needs Git and Docker with Compose; CI runs it on Linux, which is also what
# Windows Learners use in WSL). It uses its own Compose project name and publishes no ports, so it can run next to
# your own café.
set -euo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
WORK="$(mktemp -d)"
export COMPOSE_PROJECT_NAME="learn-sql-test-$$"
cleanup() {
  docker compose --project-name "$COMPOSE_PROJECT_NAME" down --volumes --remove-orphans >/dev/null 2>&1 || true
  rm -rf "$WORK"
}
trap cleanup EXIT
cd "$WORK"
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
compose() { docker compose --progress quiet "$@"; }
# sql QUERY [psql options] — runs QUERY in the cafe database as postgres, printing bare values (| between columns).
sql() {
  local query="$1"
  shift
  compose exec -T db psql -X -A -t -q "$@" -c "$query"
}
# psql_out [psql options] — what psql prints (errors included) for the SQL on stdin.
psql_out() { compose exec -T db psql -X -q "$@" 2>&1 || true; }
# same QUERY EXPECTED MESSAGE [psql options] — fails with MESSAGE unless QUERY prints exactly EXPECTED.
same() {
  local query="$1" expected="$2" message="$3" got
  shift 3
  got="$(sql "$query" "$@" 2>&1)"
  [ "$got" = "$expected" ] || fail "$message (expected '$expected', got '$got')"
}
# plan QUERY — the plan EXPLAIN shows for QUERY.
plan() { sql "EXPLAIN $1"; }

docker compose version >/dev/null 2>&1 || fail "Docker with Compose is needed"

# ---- the repository ------------------------------------------------------------------------------
bash "$SCRIPT" --help | grep -q -- "--lesson 4" || fail "--help should explain --lesson"
if bash "$SCRIPT" --lesson 12 x >/dev/null 2>&1; then fail "--lesson 12 should be refused"; fi
bash "$SCRIPT" >/dev/null
cd learn-sql-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10 11; do
  [ "$(git rev-parse "lesson-$n-start")" = "$(git rev-parse main)" ] || fail "tag lesson-$n-start should be main"
done
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' main)" = "Learn Practice <practice@learn.invalid> 2026-12-03T09:01" ] \
  || fail "the commit has the wrong author or date"
[ -x reset.sh ] || fail "reset.sh should be executable"
while read -r image; do
  echo "$image" | grep -Eq ':[0-9]+\.[0-9]+(\.[0-9]+)?(-[a-z]+)*$' || fail "image $image is not pinned to an exact version"
done < <(sed -n 's/^ *image: //p' compose.yaml)
grep -q "ports:" compose.yaml && fail "compose.yaml should publish no ports"
if ./reset.sh --lesson 0 >/dev/null 2>&1; then fail "reset.sh --lesson 0 should be refused"; fi
pass "one tagged commit with a fixed author and date, pinned images, no published ports"

# ---- one command reaches a Lesson's starting point, with the database running ---------------------
cd "$WORK"
bash "$SCRIPT" --force --lesson 1 >/dev/null 2>&1 || fail "--force --lesson 1 should start the database"
cd learn-sql-practice
[ "$(git rev-parse HEAD)" = "$(git rev-parse lesson-1-start)" ] || fail "--lesson 1 should check out lesson-1-start"
[ -n "$(compose ps --status running --quiet db)" ] || fail "db is not running"
pass "setup.sh --lesson 1 builds the repository and starts the database"

# The data: the same rows on every computer.
same "SELECT count(*) FROM suppliers" 7 "suppliers"
same "SELECT count(*) FROM stock" 16 "stock"
same "SELECT count(*) FROM menu_items" 30 "menu_items"
same "SELECT count(*) FROM customers" 5000 "customers"
same "SELECT count(*) FROM orders" 99977 "orders"
same "SELECT count(*) FROM order_lines" 163769 "order_lines"
same "SELECT md5(string_agg(t::text, '|' ORDER BY customer_id)) FROM customers t" 2ef99a66afca66b3b065dd0e21944e17 \
  "the customers should be the same everywhere"
same "SELECT md5(string_agg(t::text, '|' ORDER BY order_id)) FROM orders t" f0b6c077a2854b874153e3dfa9999cc2 \
  "the orders should be the same everywhere"
same "SELECT md5(string_agg(t::text, '|' ORDER BY order_line_id)) FROM order_lines t" 36c2d703ac343d0a730ddd11e855a121 \
  "the order lines should be the same everywhere"
same "SELECT min(ordered_at)::date || ' ' || max(ordered_at)::date FROM orders" "2026-01-01 2026-06-30" "the orders' dates"
same "SELECT count(*) FROM pg_indexes WHERE schemaname = 'public'" 10 "only primary keys and UNIQUE indexes to start"
pass "7 suppliers, 16 stock rows, 30 menu items, 5,000 customers, 99,977 orders and 163,769 order lines, as always"

# Lesson 1: files versus a database, and connecting with psql.
head -1 files/orders-2026-06-30.csv | grep -q "^order_id,ordered_at,customer,email,item,quantity,price$" || fail "the CSV's header"
[ "$(wc -l <files/orders-2026-06-30.csv | tr -d ' ')" = 731 ] || fail "the CSV should have 730 lines and a header"
[ "$(grep -c ',Latte,' files/orders-2026-06-30.csv)" = 84 ] || fail "grep should count 84 Latte lines"
csv="$(sql "COPY (SELECT o.order_id, to_char(o.ordered_at, 'YYYY-MM-DD HH24:MI:SS') AS ordered_at, c.name AS customer,
  c.email, m.name AS item, l.quantity, l.unit_price AS price FROM orders o JOIN order_lines l USING (order_id)
  JOIN menu_items m USING (menu_item_id) LEFT JOIN customers c USING (customer_id)
  WHERE o.ordered_at >= '2026-06-30' AND o.status <> 'cancelled' ORDER BY l.order_line_id) TO STDOUT WITH (FORMAT csv, HEADER)")"
[ "$csv" = "$(cat files/orders-2026-06-30.csv)" ] || fail "files/orders-2026-06-30.csv should match the database"
same "SELECT sum(l.quantity) FROM order_lines l JOIN orders o USING (order_id) JOIN menu_items m USING (menu_item_id)
  WHERE m.name = 'Latte' AND o.ordered_at >= '2026-06-30' AND o.status <> 'cancelled'" 98 "98 lattes on 30 June"
psql_out <<<'SELECT version();' | grep -q "PostgreSQL 19.0" || fail "psql should reach PostgreSQL 19.0"
psql_out <<<'\conninfo' | grep -q 'Database *| cafe' || fail "\\conninfo should show the cafe database"
psql_out <<<'\conninfo' | grep -q 'Client User *| postgres' || fail "\\conninfo should show the postgres user"
dt="$(psql_out <<<'\dt')"
for table in customers menu_items order_lines orders stock suppliers; do
  echo "$dt" | grep -q " $table " || fail "\\dt should list $table"
done
psql_out <<<'\l' | grep -q "^ cafe " || fail "\\l should list cafe"
pass "the CSV matches the database; psql connects to cafe and lists its six tables"

# Lesson 2: CREATE TABLE, column types, NULL and \d.
psql_out <<'SQL' >/dev/null
CREATE TABLE bookings (
  booking_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_name text NOT NULL,
  party_size integer NOT NULL,
  booked_for timestamptz NOT NULL,
  deposit numeric(6, 2),
  high_chair boolean NOT NULL DEFAULT false,
  notes text
);
SQL
d="$(psql_out <<<'\d bookings')"
echo "$d" | grep -Eq "booking_id +\| integer +\| +\| not null \| generated always as identity" || fail "\\d should show the identity column ($d)"
echo "$d" | grep -Eq "deposit +\| numeric\(6,2\) +\| +\| +\|" || fail "\\d should show deposit as nullable numeric(6,2)"
echo "$d" | grep -q '"bookings_pkey" PRIMARY KEY, btree (booking_id)' || fail "\\d should show the primary key"
sql "INSERT INTO bookings (customer_name, party_size, booked_for) VALUES ('Sam', 4, '2026-07-04 12:30+01')" >/dev/null
same "SELECT deposit IS NULL, notes IS NULL, high_chair, booked_for FROM bookings" "t|t|f|2026-07-04 11:30:00+00" "a new booking's NULLs and default"
psql_out <<<"INSERT INTO bookings (party_size, booked_for) VALUES (2, now());" | grep -q 'null value in column "customer_name"' \
  || fail "NOT NULL should refuse a booking with no name"
psql_out <<<"INSERT INTO bookings (customer_name, party_size, booked_for) VALUES ('Ali', 'two', now());" \
  | grep -q 'invalid input syntax for type integer: "two"' || fail "integer should refuse 'two'"
same "SELECT NULL = NULL, (NULL = NULL) IS NULL, 1 + NULL IS NULL" "|t|t" "NULL = NULL should be NULL"
same "SELECT count(*), count(phone) FROM customers" "5000|3464" "count(phone) skips the 1,536 NULL phones"
psql_out <<<'\d menu_items' | grep -Eq "details +\| jsonb +\| +\| not null \| '\{\}'::jsonb" || fail "\\d menu_items should show details jsonb"
pass "CREATE TABLE with types, NOT NULL, DEFAULT and NULL, and \\d"

# Lesson 3: SELECT columns, aliases, expressions and DISTINCT.
same "SELECT count(DISTINCT category) FROM menu_items" 7 "seven categories"
same "SELECT string_agg(DISTINCT category, ',' ORDER BY category) FROM menu_items" \
  "bakery,breakfast,cakes,coffee,lunch,other drinks,tea" "the categories"
same "SELECT name || ': £' || price FROM menu_items WHERE menu_item_id = 1" "Flat white: £3.20" "an expression"
same "SELECT count(DISTINCT city) FROM customers" 8 "eight cities"
pass "DISTINCT, aliases and expressions"

# Lesson 4: WHERE, AND/OR, IN, LIKE, BETWEEN, IS NULL, ORDER BY, LIMIT and OFFSET.
same "SELECT count(*) FROM customers WHERE phone IS NULL" 1536 "1,536 customers have no phone"
same "SELECT count(*) FROM customers WHERE name LIKE 'Sam %'" 116 "116 customers called Sam"
same "SELECT count(*) FROM menu_items WHERE price BETWEEN 3 AND 4" 14 "14 items between £3 and £4"
same "SELECT count(*) FROM menu_items WHERE category IN ('tea', 'coffee') AND price < 3" 5 "5 cheap teas and coffees"
same "SELECT string_agg(name, ',') FROM (SELECT name FROM menu_items ORDER BY price DESC, name LIMIT 3 OFFSET 1) t" \
  "Chicken salad wrap,Falafel wrap,Cheese toastie" "ORDER BY, LIMIT and OFFSET"
same "SELECT count(*) FROM orders WHERE customer_id IS NULL" 21120 "21,120 walk-in orders"
pass "filtering, sorting and paging"

# Lesson 5: inner, left, right and full joins, and duplicated rows.
same "SELECT count(*) FROM menu_items m JOIN order_lines l USING (menu_item_id) WHERE m.name = 'Pumpkin spice latte'" 0 \
  "nobody has ordered the Pumpkin spice latte"
same "SELECT m.name FROM menu_items m LEFT JOIN order_lines l USING (menu_item_id) WHERE l.order_line_id IS NULL" \
  "Pumpkin spice latte" "a LEFT JOIN finds the item never ordered"
same "SELECT count(*) FROM customers c LEFT JOIN orders o USING (customer_id) WHERE o.order_id IS NULL" 11 \
  "11 customers have never ordered"
same "SELECT count(*) FROM stock s FULL JOIN suppliers p USING (supplier_id)" 17 "the full join has 17 rows"
same "SELECT string_agg(coalesce(s.ingredient, '-') || '/' || coalesce(p.name, '-'), ',' ORDER BY s.ingredient NULLS FIRST)
  FROM stock s FULL JOIN suppliers p USING (supplier_id) WHERE s.ingredient IS NULL OR p.name IS NULL" \
  "-/Sweet Things Syrups,cocoa powder/-,vanilla syrup/-" "the full join's unmatched rows"
same "SELECT count(*) FROM stock s RIGHT JOIN suppliers p USING (supplier_id)" 15 "the right join keeps every supplier"
same "SELECT count(*), count(DISTINCT o.order_id) FROM orders o JOIN order_lines l USING (order_id) WHERE o.customer_id = 42" \
  "83|44" "joining lines repeats each order once per line"
pass "inner, left, right and full joins, and the rows a join repeats"

# Lesson 6: COUNT, SUM, AVG, GROUP BY, HAVING, and daily takings with a window function.
same "SELECT sum(l.quantity * l.unit_price) FROM orders o JOIN order_lines l USING (order_id) WHERE o.status <> 'cancelled'" \
  647029.45 "total takings"
same "SELECT channel || ':' || count(*) FROM orders GROUP BY channel ORDER BY channel" "$(printf 'app:29789\ncounter:60186\nphone:10002')" \
  "orders by channel"
same "SELECT count(*) FROM (SELECT customer_id FROM orders WHERE customer_id IS NOT NULL GROUP BY customer_id HAVING count(*) >= 50) t" \
  54 "54 customers with 50 or more orders"
same "SELECT day || ' ' || takings || ' ' || running FROM (SELECT o.ordered_at::date AS day, sum(l.quantity * l.unit_price) AS takings,
  sum(sum(l.quantity * l.unit_price)) OVER (ORDER BY o.ordered_at::date) AS running FROM orders o JOIN order_lines l USING (order_id)
  WHERE o.status <> 'cancelled' AND o.ordered_at < '2026-01-03' GROUP BY 1) t ORDER BY day" \
  "$(printf '2026-01-01 3428.75 3428.75\n2026-01-02 3352.65 6781.40')" "daily takings with a running total"
pass "aggregates, GROUP BY, HAVING and a window function"

# Lesson 7: INSERT, UPDATE, DELETE, RETURNING and ON CONFLICT.
same "INSERT INTO orders (customer_id, ordered_at, channel, status) VALUES (42, '2026-07-01 08:00+00', 'app', 'placed') RETURNING order_id" \
  99978 "a new order should get id 99978"
same "UPDATE stock SET quantity = quantity - 1 WHERE ingredient = 'oat milk' RETURNING quantity" 8.00 "UPDATE … RETURNING"
same "INSERT INTO stock (ingredient, quantity, unit, reorder_level, supplier_id, updated_at)
  VALUES ('oat milk', 24, 'l', 12, 3, '2026-07-01 09:00+00')
  ON CONFLICT (ingredient) DO UPDATE SET quantity = stock.quantity + EXCLUDED.quantity, updated_at = EXCLUDED.updated_at
  RETURNING stock_id, quantity" "4|32.00" "an upsert should add to the oat milk"
psql_out <<<"INSERT INTO stock (ingredient, quantity, unit, reorder_level, updated_at) VALUES ('oat milk', 1, 'l', 1, now());" \
  | grep -q 'duplicate key value violates unique constraint "stock_ingredient_key"' || fail "a plain INSERT of oat milk should fail"
psql_out <<<"DELETE FROM menu_items WHERE name = 'Latte';" \
  | grep -q 'violates foreign key constraint "order_lines_menu_item_id_fkey"' || fail "a Latte that's been ordered can't be deleted"
same "DELETE FROM menu_items WHERE name = 'Pumpkin spice latte' RETURNING menu_item_id" 30 "an item never ordered can be deleted"
same "WITH gone AS (DELETE FROM orders WHERE order_id = 1 RETURNING order_id) SELECT count(*) FROM order_lines WHERE order_id = 1" 3 \
  "the order's lines are still visible inside the same statement"
same "SELECT count(*) FROM order_lines WHERE order_id = 1" 0 "deleting an order deletes its lines (ON DELETE CASCADE)"
same "BEGIN; DELETE FROM customers WHERE customer_id = 5000; ROLLBACK; SELECT count(*) FROM customers" 5000 "ROLLBACK undoes a DELETE"
pass "insert, update, delete, RETURNING, upserts, and foreign keys that stop unsafe deletes"

# Lesson 8: roles, GRANT and REVOKE, least privilege, and pg_hba.conf.
psql_out <<'SQL' >/dev/null
CREATE ROLE reporting LOGIN;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO reporting;
CREATE ROLE cafe_app LOGIN PASSWORD 'cafe-app-secret';
GRANT SELECT ON menu_items, stock, customers TO cafe_app;
GRANT SELECT, INSERT, UPDATE ON orders, order_lines TO cafe_app;
SQL
same "SELECT count(*) FROM orders" 99977 "reporting can read orders" --username reporting
psql_out --username reporting <<<"DELETE FROM orders WHERE order_id = 2;" | grep -q "permission denied for table orders" \
  || fail "reporting can't delete orders"
same "INSERT INTO orders (customer_id, ordered_at, channel, status) VALUES (7, '2026-07-01 08:05+00', 'app', 'placed') RETURNING order_id" \
  99979 "the café app can place an order" --username cafe_app
psql_out --username cafe_app <<<"SELECT count(*) FROM suppliers;" | grep -q "permission denied for table suppliers" \
  || fail "the café app can't read suppliers"
sql "REVOKE SELECT ON customers FROM reporting" >/dev/null
psql_out --username reporting <<<"SELECT email FROM customers LIMIT 1;" | grep -q "permission denied for table customers" \
  || fail "REVOKE should take customers away from reporting"
psql_out <<<'\du' | grep -q "^ reporting " || fail "\\du should list reporting"
psql_out <<<'\dp orders' | grep -q "reporting=r/postgres" || fail "\\dp should show reporting's SELECT"
same "SHOW hba_file" /var/lib/postgresql/19/docker/pg_hba.conf "where pg_hba.conf is"
compose exec -T db grep -Eq "^host +all +all +all +scram-sha-256" /var/lib/postgresql/19/docker/pg_hba.conf \
  || fail "pg_hba.conf should ask for a password over the network"
same "SELECT count(*) FROM pg_hba_file_rules WHERE auth_method = 'trust'" 6 "pg_hba_file_rules lists the rules"
pass "roles, GRANT and REVOKE, least privilege for the app and reporting, and pg_hba.conf"

# Lesson 9: pg_dump and pg_restore, plain and custom formats, a fresh server, and checking the backup.
./reset.sh --lesson 9 >/dev/null
mkdir -p backups
compose exec -T db pg_dump --format=custom cafe >backups/cafe.dump
compose exec -T db pg_dump cafe >backups/cafe.sql
head -c 5 backups/cafe.dump | grep -q PGDMP || fail "a custom-format dump starts with PGDMP"
grep -q "^CREATE TABLE public.orders (" backups/cafe.sql || fail "a plain dump is SQL"
compose exec -T db pg_restore --list <backups/cafe.dump | grep -q "TABLE DATA public order_lines" \
  || fail "pg_restore --list should list the order_lines data"
[ -z "$(git status --porcelain)" ] || fail "backups should be ignored by Git"
compose up --detach --wait fresh >/dev/null 2>&1 || fail "the fresh server should start"
{ compose exec -T fresh psql -X -c 'SELECT 1' 2>&1 || true; } | grep -q 'database "cafe" does not exist' || fail "the fresh server starts empty"
compose exec -T fresh createdb cafe
compose exec -T fresh pg_restore --dbname=cafe <backups/cafe.dump || fail "pg_restore should restore the dump"
[ "$(compose exec -T fresh psql -XAtc 'SELECT count(*) FROM order_lines')" = 163769 ] || fail "the restored copy should have every order line"
compose exec -T fresh createdb cafe_plain
compose exec -T fresh psql -X -q --set ON_ERROR_STOP=1 --dbname cafe_plain <backups/cafe.sql >/dev/null || fail "psql should restore a plain dump"
[ "$(compose exec -T fresh psql -XAt --dbname cafe_plain -c 'SELECT count(*) FROM customers')" = 5000 ] || fail "the plain copy has 5,000 customers"
pass "pg_dump in both formats, restored into a fresh server with pg_restore and psql"

# Lesson 10: EXPLAIN, EXPLAIN ANALYZE, sequential and index scans, B-tree and GIN, and pg_stat_statements.
./reset.sh --lesson 10 >/dev/null
[ -z "$(compose ps --all --quiet fresh)" ] || fail "reset.sh should remove the fresh server"
plan "SELECT * FROM orders WHERE customer_id = 42" | grep -q "^Seq Scan on orders  (cost=0.00..2142.71 rows=44 width=39)" \
  || fail "EXPLAIN should show a Seq Scan with the same estimate everywhere"
sql "EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 42" | grep -q "Rows Removed by Filter: 99933" \
  || fail "EXPLAIN ANALYZE should show the rows the filter removed"
sql "CREATE INDEX orders_customer_id_idx ON orders (customer_id)" >/dev/null
plan "SELECT * FROM orders WHERE customer_id = 42" | grep -Eq "(Bitmap Index|Index) Scan on orders_customer_id_idx" \
  || fail "the B-tree index should be used"
plan "SELECT count(*) FROM order_lines WHERE options @> '{\"syrup\": \"lavender\"}'" | grep -q "Seq Scan on order_lines" \
  || fail "JSONB containment should start as a Seq Scan"
sql "CREATE INDEX order_lines_options_idx ON order_lines USING gin (options)" >/dev/null
plan "SELECT count(*) FROM order_lines WHERE options @> '{\"syrup\": \"lavender\"}'" | grep -q "Bitmap Index Scan on order_lines_options_idx" \
  || fail "the GIN index should be used"
same "SELECT count(*) FROM order_lines WHERE options @> '{\"syrup\": \"lavender\"}'" 148 "148 lavender syrups"
sql "CREATE EXTENSION pg_stat_statements" >/dev/null
sql "SELECT pg_stat_statements_reset()" >/dev/null
sql "SELECT count(*) FROM orders WHERE ordered_at::date = '2026-03-14'" >/dev/null
sql "SELECT query, calls FROM pg_stat_statements" | grep -q "ordered_at::date = \$1" || fail "pg_stat_statements should record the query"
pass "EXPLAIN shows Seq Scans, B-tree and GIN indexes are used, and pg_stat_statements records queries"

# Lesson 11: JSONB, indexing it, and full-text search.
./reset.sh --lesson 11 >/dev/null
same "SELECT count(*) FROM pg_indexes WHERE schemaname = 'public'" 10 "reset.sh should drop Lesson 10's indexes"
same "SELECT details ->> 'calories' FROM menu_items WHERE name = 'Mocha'" 290 "->> reads a JSONB field"
same "SELECT count(*) FROM menu_items WHERE details @> '{\"vegan\": true}'" 10 "10 vegan items"
same "SELECT count(*) FROM menu_items WHERE details ? 'caffeine_mg'" 13 "13 items list their caffeine"
same "SELECT count(*) FROM menu_items WHERE details -> 'allergens' ? 'nuts'" 2 "2 items contain nuts"
same "SELECT jsonb_pretty(details -> 'sizes') FROM menu_items WHERE name = 'Latte'" "$(printf '[\n    "regular",\n    "large"\n]')" \
  "jsonb_pretty"
same "SELECT options ->> 'milk', count(*) FROM order_lines WHERE options ? 'milk' GROUP BY 1 ORDER BY 2 DESC LIMIT 1" "oat|7865" \
  "oat is the favourite milk"
same "SELECT string_agg(name, ',' ORDER BY name) FROM menu_items WHERE to_tsvector('english', description) @@ to_tsquery('english', 'chocolate')" \
  "Cappuccino,Chocolate brownie,Hot chocolate,Mocha,Pain au chocolat" "full-text search for chocolate"
same "SELECT string_agg(name, ',' ORDER BY name) FROM menu_items WHERE to_tsvector('english', description) @@ websearch_to_tsquery('english', 'steamed milk -chocolate')" \
  "Chai latte,Flat white,Latte,Pumpkin spice latte" "websearch_to_tsquery with a minus"
same "SELECT to_tsvector('english', 'Croissants baked every morning')" "'bake':2 'croissant':1 'everi':3 'morn':4" "stemming"
sql "ALTER TABLE menu_items ADD COLUMN search tsvector GENERATED ALWAYS AS (to_tsvector('english', name || ' ' || description)) STORED" >/dev/null
sql "CREATE INDEX menu_items_search_idx ON menu_items USING gin (search)" >/dev/null
same "SELECT name FROM menu_items WHERE search @@ to_tsquery('english', 'almonds') ORDER BY ts_rank(search, to_tsquery('english', 'almonds')) DESC LIMIT 1" \
  "Almond croissant" "ranking a search"
pass "JSONB operators, a GIN index, and tsvector and tsquery searches"

# reset.sh puts everything back.
./reset.sh >/dev/null
same "SELECT count(*) FROM pg_tables WHERE schemaname = 'public'" 6 "reset.sh should drop the bookings table"
same "SELECT count(*) FROM pg_roles WHERE rolname IN ('reporting', 'cafe_app')" 0 "reset.sh should drop Lesson 8's roles"
same "SELECT md5(string_agg(t::text, '|' ORDER BY order_id)) FROM orders t" f0b6c077a2854b874153e3dfa9999cc2 "reset.sh rebuilds the orders"
pass "reset.sh drops what the Lessons made and rebuilds the same café"

# Running again refuses to overwrite, unless --force (which also stops the database and throws its data away).
cd "$WORK"
if bash "$SCRIPT" >/dev/null 2>&1; then fail "it should refuse to overwrite an existing folder"; fi
bash "$SCRIPT" --force >/dev/null || fail "--force should recreate the folder"
[ -z "$(docker ps --quiet --filter "label=com.docker.compose.project=$COMPOSE_PROJECT_NAME")" ] || fail "--force should stop the database"
[ -z "$(docker volume ls --quiet --filter "label=com.docker.compose.project=$COMPOSE_PROJECT_NAME")" ] || fail "--force should remove the data"
bash "$SCRIPT" "$WORK/custom place" >/dev/null || fail "a folder with a space in its name should work"
[ -d "$WORK/custom place/.git" ] || fail "custom folder not created"
pass "re-runs, --force and custom folders work"

echo "✓ all SQL practice repo checks passed on $(uname -s) with $(git --version) and Docker $(docker version --format '{{.Server.Version}}')"
