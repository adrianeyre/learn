# Learn Café context map

The café's code is split into three **bounded contexts**. Each one has its own model and its own words, and the same
word can mean different things in each. `tests/test_boundaries.py` checks the code keeps to this map.

| Context  | Package          | What it looks after                                  | A "latte" here is                                |
| -------- | ---------------- | ---------------------------------------------------- | ------------------------------------------------ |
| Ordering | `cafe/ordering/` | The counter: the menu, prices and Orders             | A Menu Item that costs £3.20                     |
| Loyalty  | `cafe/loyalty/`  | Customers' Stamps and Free Drinks                    | One drink, worth one Stamp                       |
| Supplies | `cafe/supplies/` | The stockroom: Ingredients, Recipes, Purchase Orders | A Recipe: 0.25 litres of milk and 18 g of coffee |

## How they relate

- **Ordering → Loyalty: Customer/Supplier.** Ordering is upstream. Loyalty is told how many drinks each Order had.
- **Ordering → Supplies: Customer/Supplier.** Ordering is upstream. Supplies is told which Menu Items were sold.
- Ordering never depends on Loyalty or Supplies.
- A context only uses another through its **front door**: the names in its `__init__.py`, never its other modules.
