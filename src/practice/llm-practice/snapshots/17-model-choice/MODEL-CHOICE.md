# Which model for which job?

From `python -m cafe models` and `python -m cafe cost` (400 requests a day, 600 tokens in and 80 out each).

| Job                                 | Model         | Why                                                                                     |
| ----------------------------------- | ------------- | --------------------------------------------------------------------------------------- |
| Menu questions in the app           | small-hosted  | Quick (about half a second an answer) and about £0.04 a day; menu questions are simple  |
| Allergen questions                  | medium-hosted | Better quality where mistakes matter, still about £0.55 a day; answers are also checked |
| Weekly menu descriptions for Martin | large-hosted  | Only a few a week, so the best writing costs pennies                                    |

We didn't choose small-open: £12 a day for the server is more than every hosted option at our size, and someone
would have to look after it. It's worth another look if the café ever needs its data to stay on its own computers,
or if the requests grow by hundreds of times.
