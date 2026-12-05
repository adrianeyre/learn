# One order, four styles

The same request, "Sam (customer C42) would like a latte", in each of the four API styles. The café runs the first
three for real; GraphQL is shown on paper only.

| Style   | How the café does it                                  | Try it                                                    |
| ------- | ----------------------------------------------------- | --------------------------------------------------------- |
| REST    | `POST /v2/orders` makes a new order resource          | `curl` with [`rest.json`](rest.json)                      |
| RPC     | `POST /rpc` calls the `placeOrder` procedure by name  | `curl` with [`rpc.json`](rpc.json)                        |
| GraphQL | one `/graphql` URL; the client asks for the fields    | [`place-order.graphql`](place-order.graphql) (not served) |
| Events  | the café announces `cafe.order.placed` after the fact | `tail -n 1 events.jsonl`                                  |

```sh
curl -s -X POST http://127.0.0.1:8000/v2/orders -H 'Content-Type: application/json' -d @styles/rest.json
curl -s -X POST http://127.0.0.1:8000/rpc -H 'Content-Type: application/json' -d @styles/rpc.json
tail -n 1 events.jsonl
```
