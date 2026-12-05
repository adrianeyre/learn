# The café: system context (C4 level 1)

The whole ordering app is one box. This picture shows who uses it, and what else it talks to.

```mermaid
flowchart TB
    barista["Barista<br/>[Person]<br/>Takes orders at the till"]
    customer["Customer<br/>[Person]<br/>Checks their stamps on the phone app"]
    manager["Café manager<br/>[Person]<br/>Changes the menu, checks the stock"]
    app["Learn Café ordering app<br/>[Software system]<br/>Menu, orders, loyalty stamps and stock"]
    supplier["SupplyCo<br/>[External system]<br/>Delivers milk, coffee and croissants"]

    barista -- "places orders using" --> app
    customer -- "checks stamps using" --> app
    manager -- "changes the menu and checks stock using" --> app
    manager -- "reorders from" --> supplier
```

In words: baristas place orders, customers check their stamps and the café manager changes the menu and checks the
stock, all through the ordering app. The manager reorders from SupplyCo, which is outside the app.
