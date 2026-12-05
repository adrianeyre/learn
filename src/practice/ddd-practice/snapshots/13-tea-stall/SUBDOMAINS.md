# Where DDD is worth it

Domain-Driven Design takes time: a glossary, bounded contexts, aggregates, events, ports and adapters. That time is
worth spending only where the café's own rules are complicated and keep changing. Everywhere else, keep it simple.

| Part of the business | Kind of subdomain | How it's built                                 | Why                                                                                                                    |
| -------------------- | ----------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Ordering             | Core              | Full DDD: aggregate, events, repository, ports | It's what makes the café the café. The menu, the offers and the rules at the counter change every month.               |
| Loyalty              | Supporting        | A small model: one entity and one reaction     | The café needs it, but the rules are simple and rarely change.                                                         |
| Supplies             | Supporting        | A small model, behind an Anti-Corruption Layer | Needed, but customers never see it. The ACL is there because SupplyCo's client is so odd, not because Supplies is big. |
| Card payments        | Generic           | Not built: the card machine's own software     | Every café takes payments the same way. Buy it, don't build it.                                                        |
| The market tea stall | None              | `tea_stall/`: one function, no model           | One person, one drink, cash. A notebook would do.                                                                      |
