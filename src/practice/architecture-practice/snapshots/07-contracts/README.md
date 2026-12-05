# Learn Café ordering app

The Learn Café's ordering app: the menu, orders, loyalty stamps and the stockroom, served over HTTP.

```sh
python -m cafe up                    # start the café on http://127.0.0.1:8000 (Ctrl+C stops it)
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
