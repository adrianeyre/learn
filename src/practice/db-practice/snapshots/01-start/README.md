# Learn Café: databases practice

The Learn Café's customers, menu, orders and stock in a SQLite database, for the Databases & Data Modelling Course.
Everything is plain SQL run through Python's built-in `sqlite3` module: no ORM, no database server to install.

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt     # pytest, every version pinned; the café itself only needs the standard library
python -m cafe.build                # makes cafe.db: every migration, then the sample data in seed.sql
python -m sqlite3 cafe.db           # ask it questions in SQL; type .quit to leave
python -m pytest
git switch --create lesson-4 lesson-4-start
```

| File                | What it is                                                                          |
| ------------------- | ----------------------------------------------------------------------------------- |
| `migrations/`       | the tables, as numbered `.sql` files: `001_create_tables.sql` first                 |
| `seed.sql`          | the sample data: 8 customers, 12 menu items, 27 orders over two weeks in April 2026 |
| `files/orders.csv`  | the café's old spreadsheet of the same orders, one row for each item ordered        |
| `cafe/db.py`        | `connect()`: opens the database                                                     |
| `cafe/migrate.py`   | the tiny migration runner: `python -m cafe.migrate`                                 |
| `cafe/build.py`     | builds `cafe.db` from scratch (or `big.db`, with 100,000 more orders: `--big`)      |
| `cafe/files.py`     | two tills saving one file at once: `python -m cafe.files`                           |
| `cafe/reports.py`   | the café's questions, each answered by one SQL query                                |
| `cafe/sheet.py`     | the spreadsheet as one wide table, and splitting it into tidy tables                |
| `cafe/orders.py`    | placing orders and looking them up: `python -m cafe.orders 1 Latte=2`               |
| `cafe/stock.py`     | the stock count, and selling from it                                                |
| `cafe/two_tills.py` | two tills selling the last Brownies at once: `python -m cafe.two_tills`             |
| `cafe/documents.py` | the same orders as JSON documents in a SQLite JSON column                           |
| `cafe/kv.py`        | a key-value store built on a Python dict                                            |

Anything a later Lesson builds says so: `NotImplementedError: Lesson 4 builds this: see README.md`.
