# Learn Café: data structures practice

The Learn Café's everyday problems, for the Data Structures & Algorithms Course: the order queue at the counter,
looking items up on the menu, the loyalty club and its leaderboard, and the delivery-route map. Each Lesson builds a
small version of a data structure by hand (in `cafe/handmade/`), then swaps in Python's built-in one and times the
two with `python -m timeit`.

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt     # pytest, every version pinned; the café itself only needs the standard library
python -m pytest
git switch --create lesson-3 lesson-3-start
```

| File                | What it is                                                               |
| ------------------- | ------------------------------------------------------------------------ |
| `cafe/menu.py`      | the menu (as a tree of sections and as a flat list) and looking items up |
| `cafe/menu_tree.py` | walking the menu tree with recursion                                     |
| `cafe/orders.py`    | orders, the queue at the counter, and finding repeat customers           |
| `cafe/till.py`      | the till, with an undo button                                            |
| `cafe/loyalty.py`   | the loyalty club: members, points and the leaderboard                    |
| `cafe/receipts.py`  | the receipts, and finding one by number                                  |
| `cafe/routes.py`    | the delivery map as a graph, and finding routes on it                    |
| `cafe/report.py`    | the end-of-day report                                                    |
| `cafe/samples.py`   | the same sample data every time, for timing with `python -m timeit`      |
| `cafe/handmade/`    | data structures built by hand: each Lesson fills one in                  |

Anything a later Lesson builds says so: `NotImplementedError: Lesson 5 builds this`.
