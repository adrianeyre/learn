# Learn Café: debugging practice

The Learn Café's till, for the Debugging & Troubleshooting Course: it reads the orders the tills save, works out
each bill, prints receipts, gives loyalty points, keeps track of stock and writes the end-of-day report. Each
Lesson starts from a tag where one bug has been planted, and ends at a tag where it's fixed.

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt     # pytest, every version pinned; the café itself only needs the standard library
python -m pytest
git switch --create lesson-1 lesson-1-start
```

| File               | What it is                                                                   |
| ------------------ | ---------------------------------------------------------------------------- |
| `cafe/__main__.py` | the command line: `python -m cafe receipt`, `day`, `stock` and `points`      |
| `cafe/orders.py`   | reading orders: one in a `.json` file, or a day of them in a `.jsonl` file   |
| `cafe/menu.py`     | the menu: every item, its section and its price in pence                     |
| `cafe/till.py`     | the bill: subtotal, then the meal deal, happy hour and voucher discounts     |
| `cafe/receipts.py` | printing a receipt                                                           |
| `cafe/loyalty.py`  | loyalty points: one for every whole pound                                    |
| `cafe/stock.py`    | recipes, the morning's stock, and what to reorder                            |
| `cafe/report.py`   | the end-of-day report                                                        |
| `data/`            | orders saved by the tills: `orders/` holds single orders, `days/` whole days |

```sh
python -m cafe receipt data/orders/1001.json        # the receipt for order 1001
python -m cafe day data/days/2026-05-01.jsonl       # the end-of-day report for Friday 1 May
python -m cafe stock data/days/2026-05-09.jsonl     # the stock left after Saturday 9 May, and what to reorder
python -m cafe points LC-0042 data/days/2026-05-04.jsonl   # a loyalty card's points
```

`receipt` prints one receipt for each order in the file; `day` adds up a whole day; `stock` starts
from the morning delivery and takes away what every order used; `points` adds up one card's points.

The offers: 50p off each coffee bought with a pastry (the meal deal), 30% off drinks from 3pm to 5pm
(happy hour), and the STUDENT10 and FRIENDS20 vouchers, which take 10% or 20% off what's left.

Prices are in pence (`330` is £3.30), so sums never lose a penny. Times are saved in UTC and shown in café time
(Europe/London).

To add something to the menu, add an `Item` to `cafe/menu.py` and its recipe to `cafe/stock.py`, with any new
ingredient in `STARTING_STOCK` and `REORDER_AT`. The tests check that nothing is missing.
