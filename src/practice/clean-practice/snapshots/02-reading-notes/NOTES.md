# What slowed me down reading `calc` in cafe/receipts.py

It works, and all 13 tests pass, but it took me a long time to see what it does.

1. The names don't say anything: `calc`, `o`, `d`, `c`, `k`, `t`, `s`, `x`, `tmp`, `amt`, `lst`.
2. `total` isn't the total: it's the price before the discount. The real total is called `final`.
3. One function does everything: prices the items, makes the kitchen ticket, works out the discount,
   lays out the receipt and adds stamps to a loyalty card.
4. Making a receipt quietly adds stamps to the card. Nothing in the name `calc` warns you.
5. It takes eight arguments, and nobody ever passes `w`, `cur`, `save_to` or `lang`.
6. Some comments are wrong: "10% off for students and staff" (staff get 25% off), and "add VAT" (VAT is
   already in the price; this works out how much of it is VAT).
7. Some comments just repeat the code ("make the receipt"), and `#print("DEBUG", lst)` is old code.
8. The spacing and quotes change from line to line.
9. I can't tell what type anything is: is `o` a list or a dict? Is `c` a card or a card number?
10. An item that isn't on the menu is skipped without a word (`except: continue`), so a mocha is free.
11. Unexplained numbers: `10`, `25`, `6`, `24` and `10` again.
12. The same three lines that lay out a price are copied five times.
13. The discount is three `if`s deep.
14. `k=True` turns a receipt into a kitchen ticket, which is a different thing altogether.
15. The list of drinks is written out twice, once here and once in `loyalty.py`.
16. In `loyalty.py`: reward rules, hooks, tiers and a history that nothing uses yet.

Every Lesson fixes some of these, one small step at a time, running `python -m pytest` after each step so
the café keeps working.
