# SQL & PostgreSQL practice repository

The SQL & PostgreSQL Course's Lessons use a small **Practice Repository**: the Learn Café's database, running in
PostgreSQL in Docker Compose on your computer (PRD §10.31). It holds the café's suppliers, stock room, menu,
loyalty-card customers, and six months of orders: about 100,000 of them, enough that a missing index really shows.
A reset script puts the database back as any Lesson starts, in a few seconds, so you can take the Lessons in any
order and try anything.

## Set it up

You need Git 2.28 or newer and Docker with Compose (Docker Desktop on macOS and Windows, or Docker Engine on Linux).
It works on macOS, Linux and Windows (in WSL), and never changes your global Git settings. You don't need to install
PostgreSQL or `psql`: they run inside the container.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/sql-practice/setup.sh          # creates ./learn-sql-practice
cd learn-sql-practice
docker compose up --detach --wait         # start PostgreSQL (the first start builds the café's database)
docker compose exec db psql               # connect to the cafe database with psql; type \q to leave
./reset.sh --lesson 4                     # put the database back as Lesson 4 starts
docker compose down                       # stop it when you've finished (your data is kept)
```

**Start any Lesson in one command**, from the folder above `learn-sql-practice`. It makes a fresh copy, starts the
database and resets it to that Lesson's starting point:

```sh
bash learn/src/practice/sql-practice/setup.sh --force --lesson 4
```

Already inside the repository? `./reset.sh --lesson 4` does the same to the database without touching your files.

| Lesson                           | Starting point                                      | What the Lesson does with it                                               |
| -------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------- |
| 1. Why Databases?                | the café                                            | `files/orders-2026-06-30.csv` with `grep`, then `psql`, `\l`, `\dt`        |
| 2. Tables, Rows & Types          | the café                                            | `CREATE TABLE bookings`, column types, `NULL`, `\d`                        |
| 3. Querying with SELECT          | the café                                            | columns, aliases, expressions, `DISTINCT`                                  |
| 4. Filtering, Sorting & Limiting | the café                                            | `WHERE`, `IN`, `LIKE`, `BETWEEN`, `IS NULL`, `ORDER BY`, `LIMIT`, `OFFSET` |
| 5. Joins                         | the café                                            | orders, order lines and menu items; suppliers and stock for full joins     |
| 6. Grouping & Aggregates         | the café                                            | `COUNT`, `SUM`, `AVG`, `GROUP BY`, `HAVING`, daily takings                 |
| 7. Changing Data                 | the café                                            | `INSERT`, `UPDATE`, `DELETE`, `RETURNING`, `ON CONFLICT` on `stock`        |
| 8. Users, Roles & Permissions    | the café, with no roles but `postgres`              | `CREATE ROLE`, `GRANT`, `REVOKE`, `\du`, `\dp`, `pg_hba.conf`              |
| 9. Backup & Restore              | the café, with the `fresh` server stopped           | `pg_dump`, `pg_restore` into the empty `fresh` server                      |
| 10. EXPLAIN & Indexes            | the café, with only primary keys and UNIQUE indexes | `EXPLAIN (ANALYZE)`, B-tree and GIN indexes, `pg_stat_statements`          |
| 11. JSONB & Full-Text Search     | the café, with only primary keys and UNIQUE indexes | `details` and `options` (JSONB), `tsvector` and `tsquery` on descriptions  |

Every Lesson starts from the same café: the database exactly as `db/` builds it. `reset.sh` builds it again from
scratch and also drops **every** other database and every role except `postgres`, resets anything changed with
`ALTER SYSTEM`, and stops and removes the `fresh` server. So a starting point never carries anything over from
another Lesson. The Git tags `lesson-1-start` to `lesson-11-start` all point at the one commit, `main`, as the files
don't change between Lessons; a commit has a fixed author and date, so its id is the same on every computer.

## The café's data

Every row is the same on every computer: the small tables are written out in `db/data.sql`, and the big ones are
made with `generate_series` after `setseed(0.2026)`. All times are in UTC.

| Table         | Rows    | Columns                                                                                                                        |
| ------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `suppliers`   | 7       | `supplier_id`, `name` (unique), `email`, `phone` (2 `NULL`), `city`                                                            |
| `stock`       | 16      | `stock_id`, `ingredient` (unique), `quantity`, `unit` (`kg`, `l`, `each`), `reorder_level`, `supplier_id`, `updated_at`        |
| `menu_items`  | 30      | `menu_item_id`, `name` (unique), `category`, `price` `numeric(5,2)`, `description`, `details` `jsonb`, `available`, `added_on` |
| `customers`   | 5,000   | `customer_id`, `name`, `email` (unique), `phone`, `city`, `loyalty_points`, `marketing_opt_in`, `joined_on`                    |
| `orders`      | 99,977  | `order_id`, `customer_id`, `ordered_at` `timestamptz`, `channel`, `status`, `collected_at`                                     |
| `order_lines` | 163,769 | `order_line_id`, `order_id`, `menu_item_id`, `quantity`, `unit_price`, `options` `jsonb`                                       |

Every `…_id` is `integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY`. Foreign keys: `stock.supplier_id` →
`suppliers`; `orders.customer_id` → `customers`; `order_lines.order_id` → `orders` (`ON DELETE CASCADE`);
`order_lines.menu_item_id` → `menu_items` (so a menu item that has been ordered can't be deleted). The only indexes
are the 6 primary keys and the 4 `UNIQUE` ones (10 in all); the foreign keys have none, for EXPLAIN & Indexes to add.
See [`db/schema.sql`](snapshots/01-cafe/db/schema.sql) for the exact types and `CHECK` rules.

Things the Lessons can rely on:

| Fact                                                                                                                                        | Good for                     |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| 7 menu categories: `bakery` 5, `breakfast` 3, `cakes` 3, `coffee` 8, `lunch` 4, `other drinks` 3, `tea` 4                                   | `DISTINCT`, `GROUP BY`       |
| The Pumpkin spice latte (id 30) has `available = false` and has never been ordered                                                          | left joins, safe `DELETE`    |
| 1,536 customers have a `NULL` `phone`; 116 are called Sam; 8 cities, London the most (1,367)                                                | `IS NULL`, `LIKE`            |
| 11 customers have never ordered: ids 4991–5000 joined in July 2026, and id 4682                                                             | left joins                   |
| 21,120 orders have a `NULL` `customer_id`: walk-ins at the counter without a loyalty card                                                   | inner vs left joins          |
| `channel`: `counter` 60,186, `app` 29,789, `phone` 10,002                                                                                   | `GROUP BY`                   |
| `status`: `collected` 97,945, `cancelled` 2,020, `ready` 7, `placed` 5 (the last 12 orders)                                                 | `WHERE`, `collected_at` NULL |
| Orders run from 2026-01-01 07:01:15 to 2026-06-30 17:59:57, about 500 a weekday and 680 a weekend day                                       | dates, daily takings         |
| Customer 42 has 44 orders with 83 lines between them                                                                                        | duplicated rows from a join  |
| Takings (`quantity * unit_price`, not cancelled): 647,029.45 in all; 3,428.75 on 1 January                                                  | `SUM`, window functions      |
| `stock`: 5 rows below `reorder_level`; `cocoa powder` and `vanilla syrup` have no supplier; Sweet Things Syrups supplies nothing            | full and right joins         |
| `menu_items.details` keys: `allergens` (array), `vegan`, `calories`, `caffeine_mg` (13 items), `sizes`, `served`, `gluten_free`, `seasonal` | JSONB                        |
| `order_lines.options`: `{}` on 111,911 lines; otherwise `size`, `milk` (oat 7,865), `extra_shot`, `syrup` (148 `lavender`), `warmed`        | JSONB and GIN                |
| `to_tsquery('english', 'chocolate')` finds 5 descriptions                                                                                   | full-text search             |
| `EXPLAIN SELECT * FROM orders WHERE customer_id = 42` is a Seq Scan, `cost=0.00..2142.71 rows=44 width=39`                                  | EXPLAIN                      |

`files/orders-2026-06-30.csv` is the last day's orders (not cancelled) as one flat file, with the customer's name
and email repeated on every line: 730 lines and a header, for Why Databases? to compare with the database.

## How to use it in a Lesson

- **psql**: `docker compose exec db psql` connects as `postgres` to `cafe` (the container sets `PGUSER` and
  `PGDATABASE`), and the prompt is `cafe=#`. There's no pager (`PSQL_PAGER` is empty), so every answer prints
  straight to the terminal, exactly as the Labs show it: use `LIMIT`, and Ctrl+C stops a long one. Inside psql, `\!` runs a command in the container, not on your computer.
- **One-off commands**: `docker compose exec db psql -c 'SELECT …'`. Add `-T` when you redirect a file in or out,
  for example `mkdir -p backups` then `docker compose exec -T db pg_dump --format=custom cafe > backups/cafe.dump`
  (the file lands on your computer, owned by you; a fresh copy has no `backups/` folder until you make one). To
  restore it into the `fresh` server, create the empty database first, as Backup & Restore does:
  `docker compose exec -T fresh createdb cafe`, then `docker compose exec -T fresh pg_restore --dbname=cafe < backups/cafe.dump`.
  `pg_restore --list < backups/cafe.dump` reads a custom dump from standard input too.
- **Other users**: inside the container, connections over the Unix socket and to 127.0.0.1 are trusted
  (`pg_hba.conf`), so `docker compose exec db psql --username reporting` works without a password; only connections
  from other computers need one (`host all all all scram-sha-256`). `SHOW hba_file` says where the file is
  (`/var/lib/postgresql/19/docker/pg_hba.conf`). The `postgres` password is `learn-cafe`, used by nothing here.
- **The `fresh` server** (Backup & Restore) is a second, empty PostgreSQL with no `cafe` database. Start it with
  `docker compose up --detach --wait fresh`, which also starts its profile (`restore`). Plain
  `docker compose down` leaves it running: stop everything with `docker compose --profile restore down`.
- **No ports are published**, so nothing outside Docker can reach the database, and it never clashes with a
  PostgreSQL you already run. Everything goes through `docker compose exec`.
- **EXPLAIN gives the same estimates everywhere**: the server runs with `default_statistics_target=1000`, so
  `ANALYZE` reads every row instead of a random sample, and `db/build.sql` ends with `VACUUM (ANALYZE)`.
  `pg_stat_statements` is preloaded (`shared_preload_libraries`) but the extension isn't created:
  EXPLAIN & Indexes runs `CREATE EXTENSION pg_stat_statements`. Timings in `EXPLAIN ANALYZE` differ every run.
- A Lesson that needs a starting point of its own can add `db/lessons/lesson-N.sql`: `reset.sh --lesson N` runs it
  after rebuilding the café.

## Versions (Last verified 2026-12-05)

Every image is pinned to an exact version ([ADR 0013](../../../docs/architectural-decision-record/0013-always-on-latest-stable-versions.md)):

| Image                  | Gives                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------- |
| `postgres:19.0-trixie` | PostgreSQL 19.0 with `psql`, `pg_dump`, `pg_restore` and `createdb` 19.0, Debian 13.8 |

Checked with Docker 29.10.1 and Docker Compose 5.8.1.

## How it's built

[`setup.sh`](setup.sh) copies [`snapshots/01-cafe/`](snapshots/01-cafe/) into a new Git repository, commits it and
tags it for every Lesson. The first time the `db` container starts with an empty data volume, the postgres image
runs `db/initdb.sh`, which runs `db/build.sql` (`schema.sql`, then `data.sql`, then `VACUUM (ANALYZE)`); `reset.sh`
runs the same `build.sql` on a running server. [`test.sh`](test.sh) builds the repository from scratch, starts the
database under its own Compose project name and checks every Lesson's exercise for real (the row counts and a
checksum of every generated table, joins, aggregates, upserts, roles and permissions, a dump restored into the
`fresh` server, index and GIN plans, JSONB and full-text queries), then removes it all. CI runs it on Linux, which
is also what Windows Learners use in WSL. Run it yourself with `bash src/practice/sql-practice/test.sh`: it publishes no ports,
so it can run while your own café is up. The Terminal Labs in the Course show output from this repository, so if
you change `db/`, run the Labs' commands again and update their output.
