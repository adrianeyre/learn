# How the café's app is built

Notes from reading the code at `lesson-1-start`. Update them whenever the shape of the app changes.

## The main parts

Everything is in `cafe/app.py`, but it does five different jobs:

| Part     | What it does                                            | Where it lives                            |
| -------- | ------------------------------------------------------- | ----------------------------------------- |
| Web      | Reads HTTP requests and writes JSON answers             | `CafeHandler.do_GET`, `do_POST`, `do_PUT` |
| Menu     | Lists the menu and changes prices                       | `do_GET` (`/menu`), `do_PUT`              |
| Ordering | Adds up an order and saves it                           | `do_POST`                                 |
| Loyalty  | Gives a stamp per drink, and a free drink for every 8   | `do_POST`, `do_GET` (`/loyalty/...`)      |
| Supplies | Takes ingredients out of stock and says what to reorder | `do_POST`, `do_GET` (`/stock`)            |
| Database | One SQLite file, `data/cafe.db`, with four tables       | `create_database`, SQL everywhere         |

## Decisions that would be hard to change (the load-bearing walls)

- **One program, one process.** Everything runs together, so it all starts, stops and is deployed together.
- **One shared database.** Every part reads and writes every table, so changing a table can break any part.
- **HTTP and JSON.** Tills and apps already call these URLs, so the API's shape is a promise to them.
- **Python and SQLite.** Changing language or database would touch every line.

## Easy to change (the furniture)

- Prices, menu items and the number of stamps for a free drink.
- The wording of error messages.
- The names of local variables and helper functions.
