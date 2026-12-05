# Where the dictionaries make change risky

Notes from reading the till before turning it into objects. Each one is fixed by a later Lesson.

1. A menu item is `{"name": ..., "kind": ..., "price": ...}`, but nothing says so: you learn the keys by reading
   every function that uses one. (Lesson 2: a `MenuItem` class.)
2. `["kind"]` is written on 6 lines in 2 files. Renaming a key means finding every one, and a typo such as
   `item["prise"]` is only found when that line runs. (Lesson 2.)
3. `order_total`, `vat_included` and `receipt` all reach inside the order's dictionary. The order can't look
   after itself. (Lesson 3: methods on an `Order` class.)
4. Any code can set a quantity to -2 or a price to -50, and the till carries on. (Lesson 4: encapsulation.)
5. The order holds the menu's own dictionaries, so changing a price in an order changes the menu. (Lessons 2 and 4.)
6. `if item["kind"] == "drink": ... elif ... == "food": ... elif ... == "gift card":` is written twice, in
   `orders.py` and `receipts.py`. A new kind of item means finding every copy. (Lessons 5 and 6.)
7. `take_payment` is one long `if`/`elif` over the ways to pay. A new way to pay means changing it. (Lesson 7.)
