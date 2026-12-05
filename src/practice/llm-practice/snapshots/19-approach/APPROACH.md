# Prompting, retrieval or fine-tuning?

Start with the simplest approach that works, and only move on when it doesn't.

| Need                                            | Approach    | Why                                                                                 |
| ----------------------------------------------- | ----------- | ----------------------------------------------------------------------------------- |
| Answer in the café's warm, short house style    | Prompting   | A system prompt changes the style today, for nothing                                |
| Know today's specials and soup                  | Retrieval   | They change every day: put today's board in the prompt, not in the model            |
| Answer allergen questions from the menu         | Retrieval   | The menu is the source of truth, and it changes when the recipes do                 |
| Read orders in the till's exact format, cheaply | Fine-tuning | Maybe later: only if prompting a small model can't get it right, with many examples |

Fine-tuning changes the model itself. It costs time and money, and the result is out of date as soon as the menu
changes, so it isn't the way to teach a model facts.
