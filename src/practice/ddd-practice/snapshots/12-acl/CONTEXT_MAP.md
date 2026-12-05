# Learn Café context map

The café's code is split into three **bounded contexts**. Each one has its own model and its own words, and the same
word can mean different things in each. `tests/test_boundaries.py` checks the code keeps to this map.

| Context  | Package          | What it looks after                                  | A "latte" here is                                |
| -------- | ---------------- | ---------------------------------------------------- | ------------------------------------------------ |
| Ordering | `cafe/ordering/` | The counter: the menu, prices and Orders             | A Menu Item that costs £3.20                     |
| Loyalty  | `cafe/loyalty/`  | Customers' Stamps and Free Drinks                    | One drink, worth one Stamp                       |
| Supplies | `cafe/supplies/` | The stockroom: Ingredients, Recipes, Purchase Orders | A Recipe: 0.25 litres of milk and 18 g of coffee |

## How they relate

- **Ordering → Loyalty: Customer/Supplier.** Ordering is upstream. Loyalty reacts to Ordering's `OrderPlaced` event,
  which says how many drinks each Order had.
- **Ordering → Supplies: Customer/Supplier.** Ordering is upstream. Supplies reacts to `OrderPlaced`, which says
  which Menu Items were sold.
- **Published Language.** `OrderPlaced` carries plain values, not Ordering's own objects, so Ordering can change
  inside without breaking anyone.
- **Shared Kernel: `cafe/shared/`.** The event bus, used by every context. Change it only when they all agree.
- Ordering never depends on Loyalty or Supplies. It doesn't know who listens to its events.

## Outside the café

- **SupplyCo → Supplies: Anti-Corruption Layer.** SupplyCo's TradeLink client (`supplyco/`) has its own codes,
  cases, dates and one-letter replies. `cafe/adapters/supplyco.py` translates between them and Supplies' Purchase
  Orders and Confirmations, so none of SupplyCo's words get into the café's model.
- A context only uses another through its **front door**: the names in its `__init__.py`, never its other modules.
