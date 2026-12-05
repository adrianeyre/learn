# Learn Café ordering app

The Learn Café's ordering app: the menu, orders, loyalty stamps and the stockroom, served over HTTP.

The café runs as four processes on your computer: a **router** on port 8000 (the front door that tills and apps
call), the **cafe** service on port 8001 (Ordering and Supplies), the **loyalty** service on port 8002 and the new
**stock** service on port 8003.

```sh
python -m cafe up                    # start every service; the router is http://127.0.0.1:8000 (Ctrl+C stops them)
python -m cafe routes                # which service serves each route
python -m cafe up --down loyalty     # start everything except Loyalty, to see what happens when it's down
python -m cafe up --slow loyalty     # make Loyalty take 3 seconds to answer
python -m cafe compare               # check the old Supplies module and the new Stock service agree
python -m cafe adr list              # list the Architecture Decision Records in docs/adr/
python -m cafe adr new "A title"     # start a new one from docs/adr/template.md
python -m cafe db                    # list the database files, and the tables in each
python -m cafe send-pending          # send stamps that couldn't reach Loyalty when the order was placed
curl http://127.0.0.1:8000/menu      # in a second terminal
python -m pytest
lint-imports                         # check the modules only use each other's public interfaces
```

| Request                   | What it does                                           |
| ------------------------- | ------------------------------------------------------ |
| `GET /health`             | Says the café is up                                    |
| `GET /menu`               | Lists the menu                                         |
| `PUT /menu/{id}`          | Adds a menu item, or changes its name or price         |
| `POST /orders`            | Places an order: `{"customer": "C42", "items": [...]}` |
| `GET /orders/{id}`        | Shows one order                                        |
| `GET /loyalty/{customer}` | Shows a customer's stamps and free drinks              |
| `GET /stock`              | Shows the stockroom, and what needs reordering         |

The café starts with fresh data every time you run `python -m cafe up`, so you always see the same answers.
Decisions about how the app is built are recorded in [`docs/adr/`](docs/adr/).
