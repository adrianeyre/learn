# Databases & Data Modelling practice repository

The Databases & Data Modelling Course's Lessons use a small **Practice Repository**: the Learn Café's customers,
menu, orders and stock in a **SQLite** database, through Python 3's built-in `sqlite3` module (PRD §10.28).
Learners write raw SQL, not an ORM. The tables are built by numbered `.sql` migrations run by a tiny runner, then
filled with a small sample of data you can read in a few minutes. There is no database server to install: the
database is one file, `cafe.db`, and `python -m sqlite3 cafe.db` opens a shell on it.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/db-practice/setup.sh            # creates ./learn-db-practice
bash learn/src/practice/db-practice/setup.sh --force    # start again from scratch
cd learn-db-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt            # pytest and its own dependencies, every version pinned
python -m cafe.build                       # makes cafe.db: every migration, then seed.sql
python -m sqlite3 cafe.db                  # type SQL, ending each statement with ;  .quit to leave
python -m pytest
git switch --create lesson-4 lesson-4-start
```

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer and Python 3.12 or newer (for
`python -m sqlite3` and `sqlite3.connect(autocommit=True)`; its SQLite must be 3.38 or newer for `STRICT` tables
and the `->>` JSON operator, which every Python 3.12+ has), and never changes your global Git settings. The café's
code uses only the standard library; `pytest` runs the tests. Every commit has a fixed author and date, so commit
ids are the same on every computer and Lessons can quote them. The sample data and the made-up rows for `--big`
are fixed, so every query prints the same rows everywhere.

`cafe.db`, `big.db` and `sheet.db` are ignored by Git: build them with the commands below, and build them again
whenever you like. Switching tags leaves them as they are (handy in Lesson 9); run `python -m cafe.build` again to
get a database that matches the code you switched to. Anything a later Lesson writes is a stub that says so, for
example `NotImplementedError: Lesson 4 builds this: see README.md`.

| Lesson                     | At `lesson-N-start`                                                                                                               | At `lesson-N-done`                                                                                                                                   |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Why Databases?           | the café's tables and sample data; `files/orders.csv`, the old spreadsheet of the same orders; `python -m cafe.files` (two tills) | no `lesson-1-done`: Lesson 1 changes no code (`lesson-2-start` is the same commit as `lesson-1-start`)                                               |
| 2 Tables, Rows & Keys      | `connect()` leaves foreign keys off, so an order for customer 99 is saved                                                         | `connect()` runs `PRAGMA foreign_keys = ON`: the order is rejected; `tests/test_keys.py`                                                             |
| 3 Modelling the Café       | no allergens                                                                                                                      | `migrations/002_allergens.sql` (`allergens` and the join table `menu_item_allergens`), their rows in `seed.sql`, and `docs/model.md`, the ER diagram |
| 4 Querying with SQL        | `cafe/reports.py`'s five queries are stubs                                                                                        | `menu`, `best_selling_drink`, `takings_by_day`, `orders_per_customer` (LEFT JOIN) and `never_ordered` (LEFT JOIN ... IS NULL)                        |
| 5 Normalisation            | `python -m cafe.sheet` loads the spreadsheet as one wide table, `order_sheet`; `normalise` is a stub                              | `normalise` splits `order_sheet` into customers, menu items, orders and order lines, in one transaction                                              |
| 6 Indexes                  | `orders_for_customer` scans every order                                                                                           | `migrations/003_index_orders_by_customer.sql`: `CREATE INDEX orders_by_customer ON orders (customer_id, placed_at)`                                  |
| 7 Transactions & ACID      | `place_order` runs each step on its own, so running out of stock half-way leaves half an order                                    | `place_order` wraps every step in `BEGIN` ... `COMMIT`, with `ROLLBACK` on any error                                                                 |
| 8 Isolation & Lost Updates | `stock.sell` reads the count, then writes count minus one; `python -m cafe.two_tills` shows a sale lost                           | `stock.sell` is one atomic `UPDATE stock SET on_hand = on_hand - :quantity ... AND on_hand >= :quantity`                                             |
| 9 Migrations               | migrations 001 to 003                                                                                                             | `migrations/004_add_loyalty_points.sql`: `ALTER TABLE customers ADD COLUMN loyalty_points ...`                                                       |
| 10 SQL or NoSQL?           | `cafe/documents.py` and `cafe/kv.py` are stubs                                                                                    | `migrations/005_order_documents.sql`; orders copied as JSON documents and queried with `->>` and `json_each`; `KeyValueStore` on a `dict`            |

Start a Lesson with, for example, `git switch --create lesson-4 lesson-4-start`. Each `lesson-N-start` (from
Lesson 3 on) is the same commit as `lesson-(N-1)-done`, and `main` is the same commit as `lesson-10-done`. Each
Lesson's new tests are in its `lesson-N-done`: `git checkout lesson-4-done -- tests/test_reports.py` brings them in
to work against.

## The café

### Tables (at `main`)

Every table is `STRICT`, so SQLite checks each value's type as most databases do. Prices are whole pence
(`280` is £2.80), never floating-point pounds. Times are text, `'YYYY-MM-DD HH:MM'`, so sorting the text sorts by
time and SQLite's `date()` function works on them.

| Table                 | Columns and constraints                                                                                                                                                                  | Added by   |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `customers`           | `id INTEGER PRIMARY KEY`, `name TEXT NOT NULL`, `email TEXT NOT NULL UNIQUE`; `loyalty_points INTEGER NOT NULL DEFAULT 0 CHECK (loyalty_points >= 0)`                                    | 001; 004   |
| `menu_items`          | `id INTEGER PRIMARY KEY`, `name TEXT NOT NULL UNIQUE`, `category TEXT NOT NULL CHECK (category IN ('drink', 'food'))`, `price_pence INTEGER NOT NULL CHECK (price_pence > 0)`            | 001        |
| `orders`              | `id INTEGER PRIMARY KEY`, `customer_id INTEGER NOT NULL REFERENCES customers (id)`, `placed_at TEXT NOT NULL`                                                                            | 001        |
| `order_lines`         | `order_id` → `orders`, `menu_item_id` → `menu_items`, `quantity INTEGER NOT NULL CHECK (quantity > 0)`, `price_pence` (the price it was sold at); `PRIMARY KEY (order_id, menu_item_id)` | 001        |
| `stock`               | `menu_item_id INTEGER PRIMARY KEY REFERENCES menu_items (id)`, `on_hand INTEGER NOT NULL CHECK (on_hand >= 0)`: one-to-one with `menu_items`                                             | 001        |
| `allergens`           | `id INTEGER PRIMARY KEY`, `name TEXT NOT NULL UNIQUE`                                                                                                                                    | 002        |
| `menu_item_allergens` | `menu_item_id` → `menu_items`, `allergen_id` → `allergens`; `PRIMARY KEY (menu_item_id, allergen_id)`: the join table for a many-to-many                                                 | 002        |
| index                 | `orders_by_customer ON orders (customer_id, placed_at)`                                                                                                                                  | 003        |
| `order_documents`     | `id INTEGER PRIMARY KEY`, `body TEXT NOT NULL CHECK (json_valid(body))`                                                                                                                  | 005        |
| `schema_migrations`   | `version INTEGER PRIMARY KEY`, `name TEXT NOT NULL`: made by the runner, one row per migration applied                                                                                   | the runner |

Relationships: a customer places many orders (one-to-many); an order has many menu items and a menu item is on many
orders (many-to-many, through `order_lines`); a menu item has one stock count (one-to-one); a menu item contains many
allergens and an allergen is in many menu items (many-to-many, through `menu_item_allergens`).

### Sample data (`seed.sql`)

| Table         | Rows | What's in it                                                                                                                                                                                                                                                   |
| ------------- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `customers`   | 8    | 1 Priya Shah, 2 Sam Lee, 3 Alex Morgan, 4 Jo Taylor, 5 Chris Patel, 6 Mia Wong, 7 Tom Hughes, 8 Zara Khan (who has no orders yet); emails `priya@example.com` and so on                                                                                        |
| `menu_items`  | 12   | drinks: 1 Espresso 220, 2 Americano 250, 3 Latte 280, 4 Cappuccino 280, 5 Flat White 300, 6 Hot Chocolate 300, 7 Peppermint Tea 220 (never ordered), 8 Orange Juice 250; food: 9 Croissant 250, 10 Blueberry Muffin 275, 11 Cheese Toastie 450, 12 Brownie 300 |
| `stock`       | 12   | 200 each of items 1 to 5, Hot Chocolate 80, Peppermint Tea 50, Orange Juice 24, Croissant 12, Blueberry Muffin 8, Cheese Toastie 6, Brownie 10                                                                                                                 |
| `orders`      | 27   | orders 1 to 11 in the week starting Monday 2026-04-13, orders 12 to 27 in the week starting Monday 2026-04-20; Priya has 5 (1, 6, 12, 17, 24), Mia's order 8 has 2 Hot Chocolates and 2 Brownies                                                               |
| `order_lines` | 46   | one to two lines per order, priced at today's menu prices                                                                                                                                                                                                      |
| `allergens`   | 4    | 1 milk, 2 gluten, 3 eggs, 4 nuts (from `lesson-3-done`), in 16 `menu_item_allergens` rows: milk in Latte, Cappuccino, Flat White, Hot Chocolate and all four foods; gluten in all four foods; eggs in Croissant, Blueberry Muffin and Brownie; nuts in Brownie |

Answers the Lessons rely on: the best-selling drink in the week starting 2026-04-20 is the Latte (9 cups), and in
the week before it was the Cappuccino (5); 11 Lattes have been sold in all; Zara Khan has no orders; nobody has
ordered Peppermint Tea; order 14 (Chris Patel: 2 Lattes and 2 Cheese Toasties) costs 1460 pence.

`files/orders.csv` is the café's old spreadsheet of the same 27 orders: 46 rows, one for each order line, with the
columns `order_id,placed_at,customer_name,customer_email,item,category,price_pence,quantity`, so every row repeats
the customer's name and email (Priya's email is on 9 rows) and the item's category and price.

`python -m cafe.build --big` makes `big.db`: the café plus customers 9 to 2,008 (`Customer 0009`,
`customer0009@example.com`, ...) and 100,000 made-up orders (ids 28 to 100,027, placed between 2025-01-01 and
2026-04-12, each with one to three lines), from a fixed random seed. Customer 42 has 47 orders. It takes about a
second and makes a file of about 9 MB.

### Code

| File                | What it is                                                                                                                                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cafe/db.py`        | `connect(path="cafe.db", timeout=5.0)`: `sqlite3.connect(..., autocommit=True)`, so Python adds no transactions of its own (write `BEGIN` / `COMMIT` / `ROLLBACK` yourself); foreign keys on from `lesson-2-done`   |
| `cafe/migrate.py`   | the tiny runner: `migrate(conn, folder)`, `status`, `version`; `python -m cafe.migrate [PATH] [--status]`. Files are `NNN_words.sql`; each runs once, in its own transaction, recorded in `schema_migrations`       |
| `cafe/build.py`     | `build(path, big=False)`: deletes the file, runs every migration, loads `seed.sql`; `python -m cafe.build [PATH] [--big]`                                                                                           |
| `cafe/samples.py`   | the made-up rows for `--big`                                                                                                                                                                                        |
| `cafe/files.py`     | the spreadsheet: `read_rows`, `write_rows`, `sold(item)` (adding up in Python); `python -m cafe.files [--database]` (two tills, on temporary copies)                                                                |
| `cafe/reports.py`   | `menu(conn, category)`, `best_selling_drink(conn, week_starting)`, `takings_by_day(conn, week_starting)`, `orders_per_customer(conn)`, `never_ordered(conn)`                                                        |
| `cafe/sheet.py`     | `load_sheet`, `make_sheet_db(path)`, `normalise(conn)`; `python -m cafe.sheet [PATH] [--normalise]`                                                                                                                 |
| `cafe/orders.py`    | `ORDERS_FOR_CUSTOMER`, `orders_for_customer`, `order_total`, `place_order(conn, customer_id, {"Latte": 2}, placed_at)`, `UnknownItem`; `python -m cafe.orders CUSTOMER_ID ITEM=QUANTITY... [--at TIME] [--db PATH]` |
| `cafe/stock.py`     | `on_hand(conn, item)`, `sell(conn, item, quantity=1)`, `OutOfStock`                                                                                                                                                 |
| `cafe/two_tills.py` | `python -m cafe.two_tills [--atomic \| --immediate]`: two connections selling Brownies, one step at a time (on a temporary database)                                                                                |
| `cafe/documents.py` | `order_as_document`, `save_document`, `copy_orders`, `load_document`, `orders_containing(conn, item)`; `python -m cafe.documents`                                                                                   |
| `cafe/kv.py`        | `KeyValueStore` with `put`, `get`, `delete` and `keys(prefix)`, keeping JSON text in a `dict`                                                                                                                       |

## Every Lesson's commands

These are the commands the Lessons run, at the tag shown, with what they print. `test.sh` checks each one.
`python -m sqlite3 cafe.db "SQL"` runs one statement and prints each row as a Python tuple; without the SQL it
opens the interactive shell (prompt `sqlite> `), where errors print the same way, such as
`IntegrityError (SQLITE_CONSTRAINT_UNIQUE): UNIQUE constraint failed: customers.email`. The `python -m sqlite3`
shell runs each line with `execute()` and doesn't turn foreign keys on.

### Lesson 1: Why Databases? (`lesson-1-start`)

```sh
python -m cafe.build
# Built cafe.db: 8 customers, 12 menu items, 27 orders, 46 order lines.
head -3 files/orders.csv
# order_id,placed_at,customer_name,customer_email,item,category,price_pence,quantity
# 1,2026-04-13 08:05,Priya Shah,priya@example.com,Latte,drink,280,1
# 1,2026-04-13 08:05,Priya Shah,priya@example.com,Croissant,food,250,1
python -m cafe.files
# The orders file has 27 orders.
# Till 1 opens the file and reads 27 orders.
# Till 2 opens the file and reads 27 orders.
# Till 1 adds order 28 (Priya Shah: 1 Latte) and saves the file.
# Till 2 adds order 28 (Sam Lee: 1 Croissant) and saves the file.
# The file now has 28 orders, not 29. Priya's Latte is gone, and nothing said so.
python -m cafe.files --database
# The database has 27 orders. Till 1 and Till 2 both connect to it.
# Till 1 adds order 28 (Priya Shah: 1 Latte).
# Till 2 adds order 29 (Sam Lee: 1 Croissant).
# The database now has 29 orders. The database numbered them, so both are kept.
python -c "from cafe.files import sold; print(sold('Latte'))"
# 11
python -m sqlite3 cafe.db "SELECT sum(quantity) FROM order_lines JOIN menu_items ON menu_items.id = order_lines.menu_item_id WHERE name = 'Latte'"
# (11,)
python -m sqlite3 cafe.db "SELECT name, price_pence FROM menu_items WHERE category = 'food'"
# ('Croissant', 250) / ('Blueberry Muffin', 275) / ('Cheese Toastie', 450) / ('Brownie', 300)   (one row per line)
```

### Lesson 2: Tables, Rows & Keys (`lesson-2-start`, then `lesson-2-done`)

```sh
python -m cafe.build
python -m sqlite3 cafe.db "INSERT INTO orders (customer_id, placed_at) VALUES (99, '2026-04-27 08:00')"
#                                     (prints nothing: saved, though there's no customer 99)
python -m sqlite3 cafe.db "SELECT * FROM orders WHERE customer_id = 99"
# (28, 99, '2026-04-27 08:00')
python -m sqlite3 cafe.db
# sqlite> PRAGMA foreign_keys = ON;
# sqlite> INSERT INTO orders (customer_id, placed_at) VALUES (99, '2026-04-27 08:00');
# IntegrityError (SQLITE_CONSTRAINT_FOREIGNKEY): FOREIGN KEY constraint failed
python -m sqlite3 cafe.db "INSERT INTO customers (name, email) VALUES ('Priya Patel', 'priya@example.com')"
# IntegrityError (SQLITE_CONSTRAINT_UNIQUE): UNIQUE constraint failed: customers.email
python -m sqlite3 cafe.db "INSERT INTO customers (email) VALUES ('ana@example.com')"
# IntegrityError (SQLITE_CONSTRAINT_NOTNULL): NOT NULL constraint failed: customers.name
python -m sqlite3 cafe.db "INSERT INTO menu_items (name, category, price_pence) VALUES ('Tap Water', 'drink', 0)"
# IntegrityError (SQLITE_CONSTRAINT_CHECK): CHECK constraint failed: price_pence > 0
python -m sqlite3 cafe.db "INSERT INTO customers (id, name, email) VALUES (1, 'Ana Silva', 'ana@example.com')"
# IntegrityError (SQLITE_CONSTRAINT_PRIMARYKEY): UNIQUE constraint failed: customers.id
python -m sqlite3 cafe.db "INSERT INTO order_lines VALUES (1, 2, 'two', 250)"
# IntegrityError (unknown): cannot store TEXT value in INTEGER column order_lines.quantity
python -c "from cafe.db import connect; connect().execute(\"INSERT INTO orders (customer_id, placed_at) VALUES (99, '2026-04-27 08:00')\"); print('saved')"
# lesson-2-start: saved
# lesson-2-done:  sqlite3.IntegrityError: FOREIGN KEY constraint failed   (the last line of a traceback)
```

A new customer inserted without an `id` gets the next one: `INSERT INTO customers (name, email) VALUES ('Ana Silva',
'ana@example.com')`, then `SELECT * FROM customers WHERE id = 9` prints `(9, 'Ana Silva', 'ana@example.com')`.

### Lesson 3: Modelling the Café (`lesson-3-start`, then `lesson-3-done`)

```sh
python -m cafe.build
python -m sqlite3 cafe.db "SELECT allergens.name FROM menu_items JOIN menu_item_allergens ON menu_item_allergens.menu_item_id = menu_items.id JOIN allergens ON allergens.id = menu_item_allergens.allergen_id WHERE menu_items.name = 'Brownie' ORDER BY allergens.name"
# ('eggs',) / ('gluten',) / ('milk',) / ('nuts',)
python -m cafe.migrate --status
# 001_create_tables.sql               applied
# 002_allergens.sql                   applied
```

`docs/model.md` holds the ER diagram (Mermaid `erDiagram`) and a table of each relationship and how it's held.

### Lesson 4: Querying with SQL (`lesson-4-start`, then `lesson-4-done`)

```sh
python -m cafe.build
python -c "from cafe.db import connect; from cafe.reports import best_selling_drink; print(best_selling_drink(connect(), '2026-04-20'))"
# lesson-4-start: NotImplementedError: Lesson 4 builds this: see README.md
# lesson-4-done:  ('Latte', 9)
python -m pytest tests/test_reports.py    # after: git checkout lesson-4-done -- tests/test_reports.py
```

At `lesson-4-done`: `menu(conn, 'food')` is `[('Croissant', 250), ('Blueberry Muffin', 275), ('Brownie', 300),
('Cheese Toastie', 450)]`; `takings_by_day(conn, '2026-04-20')` is `[('2026-04-20', 2290), ('2026-04-21', 1135),
('2026-04-22', 1380), ('2026-04-23', 970), ('2026-04-24', 1450), ('2026-04-25', 1895), ('2026-04-26', 1080)]`;
`orders_per_customer(conn)` is `[('Priya Shah', 5), ('Alex Morgan', 4), ('Chris Patel', 4), ('Jo Taylor', 4),
('Sam Lee', 4), ('Mia Wong', 3), ('Tom Hughes', 3), ('Zara Khan', 0)]`; `never_ordered(conn)` is
`['Peppermint Tea']`.

### Lesson 5: Normalisation (`lesson-5-start`, then `lesson-5-done`)

```sh
python -m cafe.sheet
# Made sheet.db: order_sheet has 46 rows.
python -m sqlite3 sheet.db "SELECT customer_email, count(*) FROM order_sheet GROUP BY customer_email ORDER BY customer_email"
# ('alex@example.com', 8) / ('chris@example.com', 7) / ('jo@example.com', 7) / ('mia@example.com', 6)
# ('priya@example.com', 9) / ('sam@example.com', 4) / ('tom@example.com', 5)
python -m cafe.sheet --normalise
# lesson-5-start: NotImplementedError: Lesson 5 builds this: see README.md
# lesson-5-done:
# Made sheet.db: order_sheet has 46 rows.
#   customers    7 rows
#   menu_items   11 rows
#   orders       27 rows
#   order_lines  46 rows
```

The anomalies to show in `sheet.db`: changing Priya's email means updating 9 rows (miss one and the sheet has two
emails for her) (update anomaly); a new menu item, or a customer like Zara with no orders, can't be added without
an order (insert anomaly); deleting Sam's 4 rows to remove his orders also deletes the only record of his name and
email (delete anomaly). After normalising, Zara and Peppermint Tea are missing for exactly that reason: the sheet
never had anywhere to keep them.

### Lesson 6: Indexes (`lesson-6-start`, then `lesson-6-done`)

```sh
python -m cafe.build --big
# Built big.db: 2,008 customers, 12 menu items, 100,027 orders, 200,002 order lines.
python -m sqlite3 big.db "EXPLAIN QUERY PLAN SELECT id, placed_at FROM orders WHERE customer_id = 42 ORDER BY placed_at DESC"
# (3, 0, 216, 'SCAN orders')                        reads all 100,027 orders
# (12, 0, 0, 'USE TEMP B-TREE FOR ORDER BY')        then sorts the 47 it found
python -m timeit -s "import sqlite3; db = sqlite3.connect('big.db')" "db.execute('SELECT id, placed_at FROM orders WHERE customer_id = 42 ORDER BY placed_at DESC').fetchall()"
# 200 loops, best of 5: 1.27 msec per loop
python -m sqlite3 big.db "CREATE INDEX orders_by_customer ON orders (customer_id, placed_at)"
python -m sqlite3 big.db "EXPLAIN QUERY PLAN SELECT id, placed_at FROM orders WHERE customer_id = 42 ORDER BY placed_at DESC"
# (3, 0, 56, 'SEARCH orders USING COVERING INDEX orders_by_customer (customer_id=?)')
python -m timeit -s "import sqlite3; db = sqlite3.connect('big.db')" "db.execute('SELECT id, placed_at FROM orders WHERE customer_id = 42 ORDER BY placed_at DESC').fetchall()"
# 20000 loops, best of 5: 11.2 usec per loop         about 100 times faster
ls -l big.db                                        # 9527296 bytes before the index, 12316672 after
```

The first numbers in each plan row (and the times) can differ between SQLite versions and computers; the words don't.
Other plans `test.sh` checks on `big.db`:

| Index                                | Plan for the same query                                                                         |
| ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `ON orders (customer_id)`            | `SEARCH orders USING INDEX ... (customer_id=?)`, then `USE TEMP B-TREE FOR ORDER BY`            |
| `ON orders (placed_at, customer_id)` | `SCAN orders USING COVERING INDEX ...`: the wrong column first, so it can't jump to customer 42 |
| `ON orders (customer_id, placed_at)` | `SEARCH orders USING COVERING INDEX ... (customer_id=?)`: jumps there, already sorted           |

`SELECT * FROM customers WHERE email = 'priya@example.com'` uses `sqlite_autoindex_customers_1`, the index UNIQUE
made; `SELECT count(*) FROM order_lines WHERE menu_item_id = 3` gives `SCAN order_lines USING COVERING INDEX
sqlite_autoindex_order_lines_1`, because the primary key's index starts with `order_id`. At `lesson-6-done`, the
migration adds the index, so `python -m cafe.build` makes it in every database.

### Lesson 7: Transactions & ACID (`lesson-7-start`, then `lesson-7-done`)

```sh
python -m cafe.build
python -m cafe.orders 1 Latte=1 Brownie=11 --at "2026-04-27 08:00"     # only 10 Brownies are left
# Could not place the order: CHECK constraint failed: on_hand >= 0
python -m sqlite3 cafe.db "SELECT * FROM orders WHERE id > 27"
# lesson-7-start: (28, 1, '2026-04-27 08:00')        half an order...
# lesson-7-done:  (prints nothing)
python -m sqlite3 cafe.db "SELECT * FROM order_lines WHERE order_id > 27"
# lesson-7-start: (28, 3, 1, 280) / (28, 12, 11, 300) ...with both its lines
python -m sqlite3 cafe.db "SELECT * FROM stock WHERE menu_item_id IN (3, 12)"
# lesson-7-start: (3, 199) / (12, 10)                ...and the Latte taken off the stock, but not the Brownies
# lesson-7-done:  (3, 200) / (12, 10)
python -m cafe.orders 1 Latte=1 Brownie=2 --at "2026-04-27 08:00"
# Placed order 28: 880 pence.
```

### Lesson 8: Isolation & Lost Updates (`lesson-8-start`, then `lesson-8-done`)

The three ways of selling are all in `cafe/two_tills.py` at both tags; the Lesson's work is making `stock.sell` safe.

```sh
python -m cafe.two_tills
# Brownies in stock: 10
# Till 1 reads the count: 10
# Till 2 reads the count: 10
# Till 1 sells one and writes 9
# Till 2 sells one and writes 9
# Brownies in stock: 9. Two were sold, so it should be 8: Till 1's sale is lost.
python -m cafe.two_tills --atomic
# Brownies in stock: 10
# Till 1 runs UPDATE stock SET on_hand = on_hand - 1 WHERE menu_item_id = 12
# Till 2 runs UPDATE stock SET on_hand = on_hand - 1 WHERE menu_item_id = 12
# Brownies in stock: 8. Two were sold and both count.
python -m cafe.two_tills --immediate
# Brownies in stock: 10
# Till 1: BEGIN IMMEDIATE
# Till 1 reads the count: 10
# Till 2: BEGIN IMMEDIATE fails with 'database is locked', so Till 2 waits
# Till 1 sells one, writes 9 and commits
# Till 2: BEGIN IMMEDIATE (it works now)
# Till 2 reads the count: 9
# Till 2 sells one, writes 8 and commits
# Brownies in stock: 8. Two were sold and both count.
python -m pytest tests/test_lost_update.py    # after: git checkout lesson-8-done -- tests/test_lost_update.py
```

`two_tills` connects with `timeout=0`, so a till that would wait says so at once; `connect()` waits up to 5 seconds.
`tests/test_lost_update.py` makes Till 2 sell between Till 1's read and write, and passes with either fix.

### Lesson 9: Migrations (`lesson-9-start`, then `lesson-9-done`)

```sh
python -m cafe.build                          # at lesson-9-start: version 3
git switch --create lesson-9 lesson-9-done    # (or write migrations/004_add_loyalty_points.sql yourself)
python -m cafe.migrate --status
# 001_create_tables.sql               applied
# 002_allergens.sql                   applied
# 003_index_orders_by_customer.sql    applied
# 004_add_loyalty_points.sql          pending
python -m cafe.migrate
# Applied 004_add_loyalty_points.sql
# cafe.db is up to date, at version 4.
python -m cafe.migrate
# cafe.db is up to date, at version 4.
python -m sqlite3 cafe.db "SELECT name, loyalty_points FROM customers WHERE id <= 2"
# ('Priya Shah', 0) / ('Sam Lee', 0)               the data is kept
python -m sqlite3 cafe.db "SELECT * FROM schema_migrations"
# (1, '001_create_tables.sql') / (2, '002_allergens.sql') / (3, '003_index_orders_by_customer.sql') / (4, '004_add_loyalty_points.sql')
```

A migration that fails part-way is rolled back and not recorded (SQLite can undo `CREATE` and `ALTER` in a
transaction): `python -m cafe.migrate` prints `Migration failed, so none of it was kept: ...` and exits 1.
`tests/test_migrate.py` shows it. Migration 004 is an "expand" step (a new column with a default, safe while old
code runs); the "contract" step (removing something old code still uses) comes later, once no code uses it.

### Lesson 10: SQL or NoSQL? (`lesson-10-start`, then `lesson-10-done`)

```sh
python -m cafe.build
python -m cafe.documents
# lesson-10-start: NotImplementedError: Lesson 10 builds this: see README.md
# lesson-10-done:  Copied 27 orders into order_documents.
python -m sqlite3 cafe.db "SELECT body FROM order_documents WHERE id = 1"
# ('{"id": 1, "placed_at": "2026-04-13 08:05", "customer": {"name": "Priya Shah", "email": "priya@example.com"}, "lines": [{"item": "Latte", "quantity": 1, "price_pence": 280}, {"item": "Croissant", "quantity": 1, "price_pence": 250}]}',)
python -m sqlite3 cafe.db "SELECT id, body ->> '$.customer.name' FROM order_documents WHERE id <= 3"
# (1, 'Priya Shah') / (2, 'Sam Lee') / (3, 'Alex Morgan')
python -m sqlite3 cafe.db "SELECT order_documents.id FROM order_documents, json_each(order_documents.body, '$.lines') AS line WHERE line.value ->> '$.item' = 'Brownie'"
# (6,) / (8,) / (16,) / (23,)
python -c "from cafe.kv import KeyValueStore
baskets = KeyValueStore()
baskets.put('basket:till-1', {'Latte': 2})
print(baskets.get('basket:till-1'), baskets.keys('basket:'))"
# {'Latte': 2} ['basket:till-1']
```

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it: `01-start`
is the café before any Lesson, and every later folder holds only the files that change (plus `_remove.txt`, listing
any files to delete, if a Lesson ever needs one). Commits are dated 2026-04-27 09:01 to 09:10. [`test.sh`](test.sh)
checks every exercise the Lessons rely on: the tags and fixed dates, only the standard library and pinned `pytest`,
the tests pass at every tag, each Lesson's new tests fail on its starting code, and every output quoted above. CI
runs it on Linux and macOS. The Terminal Labs in the Course show output from this repository, so if you change a
snapshot, run the Labs' commands again and update their output.
