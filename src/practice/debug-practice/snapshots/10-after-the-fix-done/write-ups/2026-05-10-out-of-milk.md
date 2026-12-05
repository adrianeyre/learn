# We ran out of milk on Sunday 10 May

**Status:** fixed in `cafe/stock.py`, with a regression test. Written up blamelessly: this is about how our code
and checks let the problem through, not about who wrote it.

## What happened

Saturday's closing stock report (`python -m cafe stock data/days/2026-05-09.jsonl`) said "Reorder: lemon drizzle
slices", so no milk was ordered. Milk had ended the day at 4000 ml, exactly its reorder level. On Sunday the café
ran out of milk at about 11:00 and couldn't sell milky coffee for the rest of the morning.

## Why (the 5 Whys)

1. Why did we run out of milk? No milk was ordered on Saturday night.
2. Why was none ordered? The stock report didn't list milk under "Reorder".
3. Why didn't it list milk? `to_reorder` only listed stock _below_ its reorder level, and milk was _at_ it.
4. Why did the code say "below" when the rule is "at or below"? The rule was written in a comment, not in a
   test, and `<` and `<=` look almost the same in review.
5. Why didn't a test catch it? The tests only checked levels well below the reorder level, never exactly at it.

**Root cause:** the boundary of the reorder rule (exactly at the level) was never tested.

## What we changed

- `to_reorder` now uses `<=`, so stock at its reorder level is listed.
- `test_reorder_at_exactly_the_reorder_level` checks the boundary, and fails if `<` comes back.

## What we'll do next

- When a rule has a boundary ("at or below", "15:00 to 17:00", "every whole pound"), test the value exactly on it.
