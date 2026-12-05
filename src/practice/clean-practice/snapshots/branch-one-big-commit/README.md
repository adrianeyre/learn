# Learn Café receipts and loyalty cards

A tiny practice repository for the Learn Clean Code Course. The café's receipts and loyalty cards work, and every
test passes, but the code is hard to read on purpose. Each Lesson makes it a little easier to read while the tests
stay green. Try anything: you can always build it again by running the setup script with --force.

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt     # pytest, ruff and mypy, every version pinned; the café needs only Python
python -m pytest -q
python -m cafe latte=2 scone --discount STUDENT --card LC-0001
python -m cafe latte=2 scone --gift      # a gift receipt, without the prices
```

| File               | What it is                                                         |
| ------------------ | ------------------------------------------------------------------ |
| `cafe/menu.py`     | what each item costs, in pence                                     |
| `cafe/receipts.py` | the customer's receipt and the kitchen's ticket for an order       |
| `cafe/loyalty.py`  | loyalty cards: a stamp for every drink, a free drink for every ten |
| `cafe/errors.py`   | the errors the café raises, such as an item not on the menu        |
| `cafe/__main__.py` | `python -m cafe`, which prints a receipt                           |
| `tests/`           | the tests that must stay green                                     |

Each Lesson starts from a tag, so you can take the Lessons in any order:

```sh
git switch --create lesson-2 lesson-2-start
```
