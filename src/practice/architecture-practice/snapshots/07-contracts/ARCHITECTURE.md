# How the café's app is built

The café is a **modular monolith**: one program, run as one process, split into three modules by _part of the
café_, not by technical job.

| Module                      | Looks after                                | Its tables         |
| --------------------------- | ------------------------------------------ | ------------------ |
| Ordering (`cafe/ordering/`) | The menu and the orders customers place    | `menu`, `orders`   |
| Loyalty (`cafe/loyalty/`)   | Customers' stamps and free drinks          | `loyalty_cards`    |
| Supplies (`cafe/supplies/`) | The stockroom, recipes and what to reorder | `recipes`, `stock` |

Each module's `__init__.py` is its **public interface**. Other modules may only use what it exports: never its
`service`, `store` or `http` files. The contracts in `.importlinter` check this on every change: run `lint-imports`. Inside a module, the layers from before are still there, just smaller: `http.py`
(presentation), `service.py` (rules and use cases) and `store.py` (data).

Ordering is told about Loyalty and Supplies when the café starts (`cafe/app.py`), and calls them when an order is
placed. Loyalty and Supplies don't know about each other, or about Ordering.

Shared by every module: `cafe/web.py` (HTTP plumbing), `cafe/money.py` (prices) and `cafe/database.py` (one SQLite
file, `data/cafe.db`).
