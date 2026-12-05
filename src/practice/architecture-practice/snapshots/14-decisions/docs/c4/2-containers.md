# The café: containers (C4 level 2)

Zooming into the ordering app. In C4, a **container** is something that runs or stores data, such as an app, a
service or a database. (It doesn't have to be a Docker container.)

```mermaid
flowchart TB
    barista["Barista<br/>[Person]"]
    customer["Customer<br/>[Person]"]

    subgraph app["Learn Café ordering app"]
        router["router<br/>[Python process, port 8000]<br/>The front door: sends each request on"]
        cafe["cafe<br/>[Python process, port 8001]<br/>Ordering and Supplies modules"]
        loyalty["loyalty<br/>[Python process, port 8002]<br/>Stamps and free drinks"]
        stock["stock<br/>[Python process, port 8003]<br/>The stockroom (replacing Supplies)"]
        cafedb[("cafe.db<br/>[SQLite]<br/>Menu, orders")]
        loyaltydb[("loyalty.db<br/>[SQLite]<br/>Loyalty cards")]
        stockdb[("stock.db<br/>[SQLite]<br/>Stock levels")]
    end

    barista -- "HTTP, JSON" --> router
    customer -- "HTTP, JSON" --> router
    router -- "orders, menu" --> cafe
    router -- "GET /loyalty/..." --> loyalty
    router -- "GET /stock" --> stock
    cafe -- "adds stamps (HTTP, 1s timeout)" --> loyalty
    cafe -- "menu-item-changed events" --> loyalty
    cafe -- "order-placed events" --> stock
    cafe --> cafedb
    loyalty --> loyaltydb
    stock --> stockdb
```

In words: every request from a till or the phone app goes to the **router**, which sends `GET /loyalty/...` to the
**loyalty** service, `GET /stock` to the new **stock** service and everything else to the **cafe** service. The cafe
service calls loyalty to add stamps, and sends events to loyalty (when the menu changes) and stock (when an order is
placed). Each service has a database of its own, and no service reads another's.
