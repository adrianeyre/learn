# The café's data model

An entity-relationship (ER) diagram of the café's database. Each box is an **entity** (a table) with its
**attributes** (columns). PK marks a primary key and FK a foreign key. The line ends are crow's feet: `||` means
exactly one, `|{` one or more, `o{` none or more.

```mermaid
erDiagram
    customers ||--o{ orders : places
    orders ||--|{ order_lines : has
    menu_items ||--o{ order_lines : "is sold on"
    menu_items ||--|| stock : "has a count in"
    menu_items ||--o{ menu_item_allergens : contains
    allergens ||--o{ menu_item_allergens : "is in"

    customers {
        INTEGER id PK
        TEXT name
        TEXT email "UNIQUE"
    }
    orders {
        INTEGER id PK
        INTEGER customer_id FK
        TEXT placed_at
    }
    order_lines {
        INTEGER order_id PK, FK
        INTEGER menu_item_id PK, FK
        INTEGER quantity
        INTEGER price_pence "the price it was sold at"
    }
    menu_items {
        INTEGER id PK
        TEXT name "UNIQUE"
        TEXT category "drink or food"
        INTEGER price_pence
    }
    stock {
        INTEGER menu_item_id PK, FK
        INTEGER on_hand
    }
    allergens {
        INTEGER id PK
        TEXT name "UNIQUE"
    }
    menu_item_allergens {
        INTEGER menu_item_id PK, FK
        INTEGER allergen_id PK, FK
    }
```

| Relationship              | Kind         | How the tables hold it                                                  |
| ------------------------- | ------------ | ----------------------------------------------------------------------- |
| customer and orders       | one-to-many  | each order has a `customer_id`                                          |
| order and menu items      | many-to-many | the join table `order_lines`, one row per item on an order              |
| menu item and stock count | one-to-one   | `stock.menu_item_id` is both its primary key and a foreign key          |
| menu item and allergens   | many-to-many | the join table `menu_item_allergens`, one row per (item, allergen) pair |
