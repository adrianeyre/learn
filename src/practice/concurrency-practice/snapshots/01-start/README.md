# Learn Café kitchen

A tiny practice repository for the Learn Concurrency & Async Course. Orders are tasks, baristas are workers, and
the stock count is shared between them. Brewing waits on the coffee machine with `sleep`, like a program waiting
on the network, so you can see what concurrency buys you without any real network. Try anything: you can always
build it again by running the setup script with `--force`.

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt     # pytest, every version pinned; the kitchen needs only Python 3.12+
python -m pytest -q
python -m kitchen.sequential
```

| File                    | What it is                                                                         |
| ----------------------- | ---------------------------------------------------------------------------------- |
| `kitchen/menu.py`       | the drinks, and how long each waits on the machine (0.2s; cold brew 2s)            |
| `kitchen/orders.py`     | an `Order`, and the `morning_rush()`: six orders, one of each drink                |
| `kitchen/stock.py`      | the shared stock count: `take` reads the count, pours (0.1s), then writes it       |
| `kitchen/barista.py`    | `brew` an order, and `make_drink`, which brews and then takes milk from the stock  |
| `kitchen/timer.py`      | `stopwatch`, which prints how long a run took, rounded down to a tenth of a second |
| `kitchen/sequential.py` | `python -m kitchen.sequential`: one barista makes the morning rush                 |
| `kitchen/sales.py`      | `python -m kitchen.sales`: add up a year of sales on four tills (real CPU work)    |
| `tests/`                | the tests                                                                          |

Later Lessons add more: `threaded.py`, `rush.py`, `mocha.py`, `tills.py`, `gil.py`, `pool.py`,
`async_kitchen.py`, `server.py`, `client.py` and `compare.py`. Each Lesson starts from a tag, so you can take the
Lessons in any order:

```sh
git switch --create lesson-2 lesson-2-start
```

Times are rounded down to a tenth of a second, so they come out the same on a busy computer. Some runs, such as
the race in Lesson 3 and the deadlock in Lesson 4, are forced on purpose with a short `sleep`, so they happen the
same way every time.
