# Learn Café glossary

The words people in the café use, and what they mean. The code uses the same words, so a barista and a developer can
talk about it without translating. `tests/test_glossary.py` checks the code never uses a word from the last column.

| Café word      | What it means                                                                                  | Don't say |
| -------------- | ---------------------------------------------------------------------------------------------- | --------- |
| Customer       | Someone who buys at the counter, known by their loyalty card number, such as C42.              | `user`    |
| Menu Item      | Something on the menu, with a price, such as a Latte at £3.20.                                 | `product` |
| Order          | What a Customer asks for at the counter: one or more Menu Items. Orders are placed.            | `process` |
| Stamp          | One mark on a Customer's loyalty card. Every drink earns one.                                  | `point`   |
| Free Drink     | What 8 Stamps earn.                                                                            |           |
| Recipe         | What one Menu Item uses up from the stockroom, such as 0.25 litres of milk for a Latte.        |           |
| Ingredient     | Something kept in the stockroom: milk, coffee, tea or croissants.                              | `item`    |
| Reorder Level  | When an Ingredient's stock drops below this, it's time to buy more.                            |           |
| Purchase Order | What the café asks its supplier to deliver. Never just "an order": that's always a Customer's. | `pending` |
| Till           | The café's software at the counter.                                                            | `system`  |
