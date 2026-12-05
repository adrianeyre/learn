# The café's quality attributes

Which qualities matter most for the café's app, in order. When two pull against each other, the one higher up wins.

| Rank | Quality attribute | Why it matters here                                                                 |
| ---- | ----------------- | ----------------------------------------------------------------------------------- |
| 1    | Correctness       | A customer must pay the price on the board, and get the stamps they earned.         |
| 2    | Maintainability   | One developer keeps the app going, and the café changes its menu every season.      |
| 3    | Availability      | If the app is down at 8 am, the queue goes out of the door.                         |
| 4    | Cost              | A small café: one small server, no paid services.                                   |
| 5    | Performance       | About 300 orders a day. Even 100 requests a second is far more than the café needs. |
| 6    | Scalability       | One café, for now. Revisit if the café opens more branches.                         |

Security matters too, but it isn't a trade-off to make here: customers' loyalty data must always be kept safe.

## A trade-off we measured

`python -m cafe bench` sends 1,000 requests to `GET /menu`. With `--cache-menu 60` the app reads the database once
instead of 1,000 times, and answers a little faster. But a new price takes up to 60 seconds to show, so a customer
could be charged a price that isn't on the board. Correctness ranks above performance, and the café is nowhere near
its performance limit, so **the menu cache stays off**.
