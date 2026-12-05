# How the café's app is built

Pictures of the café at two zoom levels are in [`docs/c4/`](docs/c4/), and the reasons for its big decisions are
in [`docs/adr/`](docs/adr/).

The café is three modules, split by _part of the café_, not by technical job. Loyalty now runs as a **service** of
its own: a separate process that Ordering calls over HTTP.

| Module                      | Looks after                                | Its tables                                                         |
| --------------------------- | ------------------------------------------ | ------------------------------------------------------------------ |
| Ordering (`cafe/ordering/`) | The menu and the orders customers place    | `menu`, `orders`                                                   |
| Loyalty (`cafe/loyalty/`)   | Customers' stamps and free drinks          | `loyalty_cards`, `stamped_orders`, `drinks` (in `data/loyalty.db`) |
| Supplies (`cafe/supplies/`) | The stockroom, recipes and what to reorder | `recipes`, `stock`                                                 |

Each module's `__init__.py` is its **public interface**. Other modules may only use what it exports: never its
`service`, `store` or `http` files. The contracts in `.importlinter` check this on every change: run `lint-imports`. Inside a module, the layers from before are still there, just smaller: `http.py`
(presentation), `service.py` (rules and use cases) and `store.py` (data).

Ordering is told about Loyalty and Supplies when the café starts (`cafe/app.py`), and calls them when an order is
placed. Loyalty and Supplies don't know about each other, or about Ordering.

## Processes

| Process   | Port | Runs                                                                  |
| --------- | ---- | --------------------------------------------------------------------- |
| `router`  | 8000 | The front door (`cafe/router.py`): sends each request on to a service |
| `cafe`    | 8001 | Ordering and Supplies                                                 |
| `loyalty` | 8002 | Loyalty                                                               |
| `stock`   | 8003 | Stock: the new stockroom service (see below)                          |

Ordering talks to Loyalty through `LoyaltyClient`, which has the same methods as `Loyalty`, so Ordering's code
hardly changed. What did change: an order and its stamps can no longer be saved in one transaction.

## When Loyalty is slow or down

Ordering's call to Loyalty is **synchronous**: the till waits for the answer. So `LoyaltyClient` waits at most 1
second for an answer (a **timeout**), tries twice more with a growing pause (**retries with backoff**), then gives
up. The order is still placed, and its stamps wait in `pending_stamps` until `python -m cafe send-pending` sends
them. Loyalty remembers which orders it has stamped, so a retry never adds the stamps twice (it's **idempotent**).

Shared by every module: `cafe/web.py` (HTTP plumbing) and `cafe/money.py` (prices). Ordering and Supplies share
`data/cafe.db` (`cafe/database.py`).

## Who owns which data

Loyalty owns its data: its tables are in a database of its own, `data/loyalty.db`, and no other service reads or
writes them. It used to read Ordering's `menu` table to tell drinks from food, so a change to that table could
break Loyalty (see the `rename-kind` branch). Now it keeps its own copy of which items are drinks, kept in step by
the `menu-item-changed` events that Ordering publishes (`cafe/events.py`) whenever the menu changes.
`cafe/migrations.py` moves Loyalty's data out of `data/cafe.db` when the café starts.

## Replacing Supplies with a strangler fig

The new **Stock** service (`cafe/stock/`) is taking over the stockroom from the Supplies module, one route at a time,
while everything else stays where it is. It has its own database, `data/stock.db`, copied from the stockroom's tables
when the café starts, and it hears about every order from Ordering's `order-placed` events.

Steps 1 and 2 are done: `GET /stock` is now answered by Stock.

1. **Shadow.** Stock runs alongside Supplies and keeps its own stock levels, but nobody asks it anything yet.
   `python -m cafe compare` checks that the two agree.
2. **Route.** Once they agree, the router sends `GET /stock` to Stock instead (one line in `cafe/router.py`). Moving
   it back is the same one-line change.
3. **Remove.** When Stock has proven itself, Supplies' code and tables can be deleted.
