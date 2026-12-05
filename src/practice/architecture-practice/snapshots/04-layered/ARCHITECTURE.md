# How the café's app is built

The café is one program in four **layers**. Each layer may only call the layers below it, never the ones above.

```text
presentation   cafe/presentation/   HTTP requests in, JSON answers out
     ↓
application    cafe/application/    what the café can do: place an order, change a price
     ↓
domain         cafe/domain/         the café's rules: prices, stamps, stock levels
     ↓
data           cafe/data/           SQLite tables and SQL
```

`cafe/app.py` puts the layers together and starts the server. It's the only file that knows about all four.

## Decisions that would be hard to change (the load-bearing walls)

- **One program, one process.** Everything runs together, so it all starts, stops and is deployed together.
- **One shared database.** Every part reads and writes every table, so changing a table can break any part.
- **HTTP and JSON.** Tills and apps already call these URLs, so the API's shape is a promise to them.
- **Layers, with calls going downwards only.** Swapping SQLite for another database touches only `cafe/data/`.

## What layers don't help with

A new feature, such as oat milk, usually needs a change in every layer (see the `oat-milk` branch). Layers split
the code by _technical job_, not by _part of the café_, so Ordering, Loyalty and Supplies are still mixed together
inside each layer.
