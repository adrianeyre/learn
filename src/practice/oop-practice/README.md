# Object-Oriented Programming practice repository

The Object-Oriented Programming Course's Lessons use a small **Practice Repository**: the Learn Café's till in
plain Python 3 (PRD §10.41). It works, and its `pytest` tests pass, but it is procedural on purpose: every menu item
and order is a dictionary, passed around between loose functions. Each Lesson turns a little more of it into
objects while the tests stay green, and the receipt it prints never changes.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/oop-practice/setup.sh              # creates ./learn-oop-practice
bash learn/src/practice/oop-practice/setup.sh --force      # start again from scratch
cd learn-oop-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt               # pytest and mypy, with every version pinned
python -m pytest -q
python -m cafe latte=2 scone
git switch --create lesson-1 lesson-1-start
```

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer and Python 3.12 or newer, and never changes
your global Git settings. The till uses only the standard library. `pytest` and `mypy` (type checker) are pinned
developer tools (PRD §10.1, [ADR 0020](../../../docs/architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)):
`requirements.txt` pins `pytest==9.2.0` and `mypy==2.4.1`, and everything they need. `mypy` checks the till from
Lesson 7, when `pyproject.toml` turns on strict mode. Every commit has a fixed author and date, so commit ids are
the same on every computer and Lessons can quote them.

Scope is the mechanics and core ideas of object-oriented programming. Design principles belong to the SOLID
Principles Course (`src/practice/solid-practice/`), named patterns to Design Patterns (`src/practice/patterns-practice/`), Entities and Value
Objects to Domain-Driven Design (`src/practice/ddd-practice/`), and the functional alternative to Functional Programming Concepts.

## Tags

Each `lesson-N-start` is the same commit as `lesson-(N-1)-done`, except Lessons 8 and 10, which start one commit
later (someone else changed the till in between). `main` is the same commit as `lesson-10-done`. Start a Lesson
with, for example, `git switch --create lesson-3 lesson-3-start`.

| Lesson                                  | Start     | Done      | At `lesson-N-start`                                                                                                          | At `lesson-N-done`                                                                                                                                                           |
| --------------------------------------- | --------- | --------- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 What Is Object-Oriented Programming?  | `f4f1ddb` | `6e56a03` | the procedural till: `MENU` is a list of dictionaries, an order is `{"lines": [...]}`; 15 tests                              | adds `NOTES.md`: 7 places the dictionaries make change risky, each fixed by a later Lesson. No code changes                                                                  |
| 2 Classes & Objects                     | `6e56a03` | `f2431b2` | `{"name": "latte", "kind": "drink", "price": 320}`; `["kind"]` on 6 lines in 2 files                                         | `class MenuItem` with `__init__(self, name, kind, price)`; `item.price` instead of `item["price"]`; 16 tests                                                                 |
| 3 Methods & Behaviour                   | `f2431b2` | `36ea23b` | `new_order`, `add_item`, `order_total`, `vat_included`, `parse_words`: functions that reach into the order's dictionary      | `class Order` with `add`, `total` and `vat`; `@classmethod from_words` (an alternative constructor) and `@staticmethod parse_word`; 18 tests                                 |
| 4 Encapsulation                         | `36ea23b` | `f62dbe9` | `latte=0` prints `Latte x0`; `item.price = -50` is accepted; `order.lines` is a public list anyone can change                | `price` is a `@property` whose setter refuses a negative price; `add` refuses a quantity under 1; `_quantities` is private, read through `lines()`; 2 lattes merge; 23 tests |
| 5 Inheritance                           | `f62dbe9` | `1e71c07` | every item has a `kind` string                                                                                               | `Drink(MenuItem)` (a large one costs 50p more) and `Food(MenuItem)` (day-old is half price), with `super().__init__()`; a `type(item) == Drink` chain is left; 28 tests      |
| 6 Polymorphism & Duck Typing            | `1e71c07` | `09d28c2` | `if type(item) == Drink: ... elif type(item) == Food: ... elif item.name == "gift-card":` in `orders.py` and `receipts.py`   | every item has `label()`, `unit_price()` and `vat_in()`; no type checks; `GiftCard` is its own class, not a `MenuItem`; 30 tests                                             |
| 7 Abstraction with ABCs & Protocols     | `09d28c2` | `7e59112` | `take_payment(method, total)` is one `if`/`elif` over `"card"`, `"cash"` and `"voucher"`; no `pyproject.toml`                | `PaymentMethod(ABC)` with `Card`, `Cash` and `LoyaltyVoucher`; `Sellable(Protocol)` in `cafe/sellable.py`; `pyproject.toml` with `[tool.mypy]` `strict = true`; 32 tests     |
| 8 Composition over Inheritance          | `99e025e` | `575c71a` | `Latte`, `OatLatte`, `ExtraShotLatte`, `OatExtraShotLatte` and the same 4 for cappuccinos: 12 classes in `menu.py`; 36 tests | `Milk` and `Extra`; a `Drink` has a `milk` and `extras`; `latte+oat+shot` on the command line; 6 classes in `menu.py`; 40 tests                                              |
| 9 Special Methods & Dataclasses         | `575c71a` | `138609d` | `latte+oat latte+oat` prints two lines, because two equal drinks are different objects                                       | `@dataclass(frozen=True)` for `MenuItem`, `Drink`, `Food`, `Milk`, `Extra` and `GiftCard`; `__str__` and `__lt__`; `python -m cafe --menu`; `cafe/formatting.py`; 45 tests   |
| 10 When OOP Helps (and When It Doesn't) | `e85efee` | `1e47531` | `Formatter(ABC)` with one subclass, `PriceFormatter` (getters and setters), and `ReceiptPrinter`: classes nobody needed      | back to `format_price(pence)` and `receipt(order)`; `REVIEW.md` says which classes earn their keep; 45 tests                                                                 |

## The till

| File                 | What it is                                                                                               |
| -------------------- | -------------------------------------------------------------------------------------------------------- |
| `cafe/menu.py`       | the menu: latte £3.20, cappuccino £3.10, tea £2.20, scone £2.50, toastie £4.50, and a £10 gift card      |
| `cafe/orders.py`     | orders: what's being bought and how many; the total and the VAT included (a sixth; none on gift cards)   |
| `cafe/receipts.py`   | the receipt                                                                                              |
| `cafe/payments.py`   | ways to pay: card, cash, and a loyalty voucher worth up to £3 with a card paying the rest                |
| `cafe/sellable.py`   | from Lesson 7: the `Sellable` Protocol                                                                   |
| `cafe/formatting.py` | from Lesson 9: `format_price` and `row`                                                                  |
| `cafe/__main__.py`   | `python -m cafe ITEM[=HOW_MANY] ... [--pay card\|cash\|voucher]`; from Lesson 9, `python -m cafe --menu` |
| `examples/`          | small programs a Lesson runs with `python -m examples.NAME`, such as the shared-list trap                |
| `NOTES.md`           | from Lesson 1: where the dictionaries make change risky                                                  |
| `REVIEW.md`          | from Lesson 10: which classes earn their keep                                                            |

The same receipts come out at every tag, and `test.sh` checks them:

```text
$ python -m cafe latte=2 scone
LEARN CAFE
Latte x2           £6.40
Scone x1           £2.50
Total              £8.90
VAT included       £1.48
$ python -m cafe latte gift-card --pay voucher
LEARN CAFE
Latte x1           £3.20
Gift card x1      £10.00
Total             £13.20
VAT included       £0.53
Loyalty voucher   -£3.00
Paid by card      £10.20
```

## Every Lesson's commands

These are the commands the Lessons run, at the tag shown, with what they print (run with Python 3.15.2 on macOS).
`test.sh` checks each one.

### Lesson 1: What Is Object-Oriented Programming? (`lesson-1-start`)

```text
$ python -m pytest -q
15 passed
$ git grep -n '\["kind"\]' -- cafe            # 6 lines: 3 in cafe/orders.py, 3 in cafe/receipts.py
$ python -m examples.dictionaries_are_risky
1. A typo in a key: KeyError('prise')
2. The total for -2 lattes: -640
3. The menu's latte now costs: 0
```

### Lesson 2: Classes & Objects (`lesson-2-start`, then `lesson-2-done`)

```text
$ python -m examples.class_attributes         # at lesson-2-done
Milk: oat and whole
Size: regular and regular
Extras on the second cup: ['syrup']
Extras on the second better cup: []
$ python -m pytest -q                         # 15 passed at the start, 16 at the end
```

### Lesson 3: Methods & Behaviour (`lesson-3-start`, then `lesson-3-done`)

```text
$ python -c 'from cafe.orders import Order; print(Order.parse_word("latte=2"))'
('latte', 2)
$ python -m pytest -q                         # 18 passed at lesson-3-done
```

### Lesson 4: Encapsulation (`lesson-4-start`, then `lesson-4-done`)

```text
$ python -m cafe latte=0                      # start: "Latte x0  £0.00"; done:
usage: python -m cafe [-h] [--pay PAY] items [items ...]
python -m cafe: error: latte=0: order at least 1
$ python -m cafe latte latte                  # done: one line, "Latte x2  £6.40"
$ python -m examples.private_names            # done
One underscore still works from outside: {'latte': 1}
So does this: 5000
Two underscores: 'Till' object has no attribute '__pin'
But the mangled name works: 1234
```

### Lesson 5: Inheritance (`lesson-5-start`, then `lesson-5-done`)

```text
$ python -c "from cafe.menu import Drink; print(Drink.__mro__)"
(<class 'cafe.menu.Drink'>, <class 'cafe.menu.MenuItem'>, <class 'object'>)
$ python -m pytest -q                         # 28 passed
```

### Lesson 6: Polymorphism & Duck Typing (`lesson-6-start`, then `lesson-6-done`)

```text
$ git grep -n 'type(item)' -- cafe            # start: 4 lines; done: nothing (exit status 1)
$ python -m examples.duck_typing              # done: a Donation, which inherits from nothing, on a receipt
LEARN CAFE
Latte x1           £3.20
Donation x1        £1.00
Total              £4.20
VAT included       £0.53
```

### Lesson 7: Abstraction with ABCs & Protocols (`lesson-7-start`, then `lesson-7-done`)

```text
$ mypy                                        # done, with [tool.mypy] in pyproject.toml
Success: no issues found in 7 source files
$ mypy examples/protocol_check.py
examples/protocol_check.py:21: error: Argument 1 to "add" of "Order" has incompatible type "Biscuit"; expected "Sellable"  [arg-type]
examples/protocol_check.py:21: note: "Biscuit" is missing following "Sellable" protocol member:
examples/protocol_check.py:21: note:     vat_in
Found 1 error in 1 file (checked 1 source file)
$ python -m examples.abstract_classes
Can't instantiate abstract class PaymentMethod without an implementation for abstract method 'pay'
Can't instantiate abstract class Cheque without an implementation for abstract method 'pay'
```

### Lesson 8: Composition over Inheritance (`lesson-8-start`, then `lesson-8-done`)

```text
$ grep -c '^class ' cafe/menu.py              # start: 12; done: 6
$ python -m cafe latte+oat+shot cappuccino+shot tea+soya+syrup=2    # done
LEARN CAFE
Latte with oat milk, extra shot x1 £4.20
Cappuccino with extra shot x1 £3.70
Tea with soya milk, vanilla syrup x2 £6.20
Total             £14.10
VAT included       £2.35
```

### Lesson 9: Special Methods & Dataclasses (`lesson-9-start`, then `lesson-9-done`)

```text
$ python -m cafe latte+oat latte+oat          # start: two "x1" lines; done: "Latte with oat milk x2 £7.20"
$ python -m cafe --menu                       # done
MENU
Tea                £2.20
Scone              £2.50
Cappuccino         £3.10
Latte              £3.20
Toastie            £4.50
$ python -m examples.identity_and_equality    # done
first == second: True
first is second: False
Look up with an equal drink: on the board
Change a frozen drink: cannot assign to field 'price'
A list as a key: cannot use 'list' as a dict key (unhashable type: 'list')
```

`examples/special_methods.py` writes `__repr__`, `__str__`, `__eq__`, `__hash__` and `__lt__` by hand, and
`examples/dataclass_fields.py` shows `field(default_factory=list)`.

### Lesson 10: When OOP Helps (and When It Doesn't) (`lesson-10-start`, then `lesson-10-done`)

```text
$ git show --stat --format='%h %s' lesson-10-start
$ git diff --stat lesson-10-start lesson-10-done
$ python -m pytest -q && mypy                 # 45 passed; Success: no issues found in 8 source files
```

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it: `01-start`
is the whole starting code, and every later folder holds only the files that change, plus `_remove.txt` listing any
files to delete. [`test.sh`](test.sh) checks every exercise the Lessons rely on; CI runs it on Linux and macOS. The
Terminal Labs in the Course show output from this repository, so if you change a snapshot, run the Labs' commands
again and update their output.
