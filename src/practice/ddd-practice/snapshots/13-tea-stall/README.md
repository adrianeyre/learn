# Learn Café

The Learn Café's software, built with Domain-Driven Design. [GLOSSARY.md](GLOSSARY.md) explains its words,
[CONTEXT_MAP.md](CONTEXT_MAP.md) shows its bounded contexts and [SUBDOMAINS.md](SUBDOMAINS.md) says where DDD is
worth it.

```sh
python -m cafe order latte croissant --customer C42
python -m cafe order tea --customer C7 --store json   # keeps Orders in orders.json
python -m tea_stall 3
python -m pytest
```

| Folder           | What's in it                                                                      |
| ---------------- | --------------------------------------------------------------------------------- |
| `cafe/ordering/` | The Ordering context: Menu Items, the Order aggregate, the Till and `OrderPlaced` |
| `cafe/loyalty/`  | The Loyalty context: loyalty cards, Stamps and Free Drinks                        |
| `cafe/supplies/` | The Supplies context: the Stockroom, Recipes, restocking and Purchase Orders      |
| `cafe/shared/`   | The Shared Kernel: the event bus                                                  |
| `cafe/adapters/` | Outside the hexagon: the command line, Order stores and the SupplyCo ACL          |
| `supplyco/`      | SupplyCo's TradeLink client, exactly as they sent it                              |
| `tea_stall/`     | The market tea stall: no DDD needed                                               |
