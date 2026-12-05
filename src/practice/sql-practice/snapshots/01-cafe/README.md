# The Learn Café's database

A practice repository for the SQL & PostgreSQL Course: the café's database, running in PostgreSQL in Docker on
your computer. Try anything: `./reset.sh` puts it all back in a few seconds.

```sh
docker compose up --detach --wait     # start PostgreSQL (the first start builds the café's database)
docker compose exec db psql           # connect to the cafe database with psql (type \q to leave)
./reset.sh --lesson 4                 # put the database back as Lesson 4 starts
docker compose down                   # stop it (add --volumes to throw the data away too)
```

| Table         | Rows    | What's in it                                                                  |
| ------------- | ------- | ----------------------------------------------------------------------------- |
| `suppliers`   | 7       | the companies the café buys from                                              |
| `stock`       | 16      | what's in the stock room, and which supplier sells it                         |
| `menu_items`  | 30      | everything the café sells, with a JSONB `details` column                      |
| `customers`   | 5,000   | people with a loyalty card                                                    |
| `orders`      | 99,977  | every order from 1 January to 30 June 2026                                    |
| `order_lines` | 163,769 | the items in each order, with the price paid and JSONB `options` (oat milk …) |

`files/orders-2026-06-30.csv` is one day's orders kept the old way, in a spreadsheet file, for the first Lesson.

| File or folder | What it is                                                                     |
| -------------- | ------------------------------------------------------------------------------ |
| `compose.yaml` | the `db` server, and an empty `fresh` server for restoring backups into        |
| `db/`          | `schema.sql` makes the tables, `data.sql` fills them, `build.sql` runs both    |
| `reset.sh`     | rebuilds the café's database, and drops any other databases and roles you made |
| `backups/`     | where Backup & Restore saves its backups (ignored by Git)                      |

Answers in `psql` print straight to the terminal, with no pager. Add `LIMIT 10` to see just the first few rows of
a big table, and press Ctrl+C to stop a long answer.
