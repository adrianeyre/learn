# What the daily sales report does besides returning an answer

Everything in `cafe/report.py` that reads or changes something outside the function it's in, or changes a value
someone else is holding. Each one makes the report harder to test or to trust. The number is the Lesson that
deals with it.

| Where                  | What it does                                                                   | Lesson |
| ---------------------- | ------------------------------------------------------------------------------ | ------ |
| `price_line`           | reads `data/prices.csv` again for every line it prices                         | 2      |
| `price_line`           | adds to the module's `sold`, `takings` and `grand_total`                       | 2, 5   |
| `price_line`           | appends a line to `audit.log`, so running the tests leaves a file behind       | 2, 10  |
| `price_line`           | works out discounts with floats and `round`                                    | 2      |
| `load_sales`           | `sales=[]` is made once, so a second call returns the first call's sales too   | 3      |
| `load_sales`           | changes each row in place to tidy the item name and quantity                   | 3      |
| `biggest_order`        | sorts the caller's list in place, so "First sale" shows the wrong time         | 3      |
| `price_line`           | an `if`/`elif` chain for the discount codes                                    | 4      |
| `best_seller`          | a loop and a variable to find the biggest number                               | 4, 5   |
| `daily_report`         | counts receipts and discounted lines by changing variables in a loop           | 5, 6   |
| `item_lines`           | builds a list by appending to it in a loop                                     | 6      |
| `daily_report`         | one long function that does every step in turn                                 | 8      |
| `load_sales`           | reads the whole file into memory at once                                       | 9      |
| `daily_report`         | reads the clock (`datetime.now()`) and prints as it goes                       | 10     |
| `tests/test_report.py` | every test has to reset the module's totals, and one has to capture the output | 10     |

Running `daily_report` twice in the same Python session prints three times the takings the second time: the
module's totals carry on from the first run, and `load_sales` hands back the first run's sales as well as the new
ones.
