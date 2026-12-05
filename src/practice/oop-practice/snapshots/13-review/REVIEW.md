# Which classes earn their keep?

A review of the finished till. A class earns its keep when it holds state that must stay valid, when it bundles
data with the behaviour that belongs to it, or when there are several kinds of thing that each behave their own way.

| Class or function                  | Keep it as a class? | Why                                                                                    |
| ---------------------------------- | ------------------- | -------------------------------------------------------------------------------------- |
| `Order`                            | Yes                 | It changes over time and guards its own rules: a quantity of at least 1                |
| `MenuItem`, `Drink`, `Food`        | Yes, as dataclasses | Values with behaviour: each works out its own price, label and VAT                     |
| `Milk`, `Extra`                    | Yes, as dataclasses | Small values that a `Drink` holds; no behaviour of their own, so a dataclass is enough |
| `GiftCard`                         | Yes                 | Another kind of thing for sale, with its own VAT rule                                  |
| `PaymentMethod` and its subclasses | Yes                 | Three ways to pay that behave differently, and more will come                          |
| `Sellable`                         | Yes, as a Protocol  | Says what the till needs from anything it sells, and `mypy` checks it                  |
| `PriceFormatter`, `Formatter`      | No: a function      | One method, a getter and setter nobody needs, and an ABC with only one subclass        |
| `ReceiptPrinter`                   | No: a function      | Made, used once and thrown away; its getters and setters are never called              |

`format_price(pence)` and `receipt(order)` do the same jobs in two short functions, with nothing to set up first.
