-- The Learn Café's tables. build.sql runs this in a new, empty cafe database, then data.sql fills them.
-- Every table has a primary key, and the obvious UNIQUE and CHECK rules, but there are no other indexes:
-- EXPLAIN & Indexes in PostgreSQL adds them.

-- The companies the café buys from.
CREATE TABLE suppliers (
  supplier_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        text NOT NULL UNIQUE,
  email       text NOT NULL,
  phone       text,            -- NULL when they'd rather be emailed
  city        text NOT NULL
);

-- What's in the stock room, and who sells it to the café.
CREATE TABLE stock (
  stock_id      integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ingredient    text NOT NULL UNIQUE,
  quantity      numeric(8, 2) NOT NULL CHECK (quantity >= 0),
  unit          text NOT NULL CHECK (unit IN ('kg', 'l', 'each')),
  reorder_level numeric(8, 2) NOT NULL,
  supplier_id   integer REFERENCES suppliers,   -- NULL: bought at the cash-and-carry
  updated_at    timestamptz NOT NULL
);

-- Everything the café sells. details holds the facts that differ from item to item, as JSON.
CREATE TABLE menu_items (
  menu_item_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name         text NOT NULL UNIQUE,
  category     text NOT NULL,
  price        numeric(5, 2) NOT NULL CHECK (price > 0),
  description  text NOT NULL,
  details      jsonb NOT NULL DEFAULT '{}',
  available    boolean NOT NULL DEFAULT true,
  added_on     date NOT NULL
);

-- People with a Learn Café loyalty card.
CREATE TABLE customers (
  customer_id      integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name             text NOT NULL,
  email            text NOT NULL UNIQUE,
  phone            text,         -- NULL when they didn't give one
  city             text NOT NULL,
  loyalty_points   integer NOT NULL DEFAULT 0 CHECK (loyalty_points >= 0),
  marketing_opt_in boolean NOT NULL DEFAULT false,
  joined_on        date NOT NULL
);

-- One row per order. A walk-in at the counter without a loyalty card has no customer.
CREATE TABLE orders (
  order_id     integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id  integer REFERENCES customers,   -- NULL for a walk-in
  ordered_at   timestamptz NOT NULL,
  channel      text NOT NULL CHECK (channel IN ('counter', 'app', 'phone')),
  status       text NOT NULL CHECK (status IN ('placed', 'ready', 'collected', 'cancelled')),
  collected_at timestamptz                     -- NULL until it's collected
);

-- What was in each order: one row per item, with the price paid and any options, such as {"milk": "oat"}.
CREATE TABLE order_lines (
  order_line_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id      integer NOT NULL REFERENCES orders ON DELETE CASCADE,
  menu_item_id  integer NOT NULL REFERENCES menu_items,
  quantity      integer NOT NULL CHECK (quantity > 0),
  unit_price    numeric(5, 2) NOT NULL,
  options       jsonb NOT NULL DEFAULT '{}'
);

COMMENT ON TABLE suppliers IS 'The companies the café buys from';
COMMENT ON TABLE stock IS 'What''s in the stock room, and who supplies it';
COMMENT ON TABLE menu_items IS 'Everything the café sells';
COMMENT ON TABLE customers IS 'People with a loyalty card';
COMMENT ON TABLE orders IS 'One row per order';
COMMENT ON TABLE order_lines IS 'The items in each order';
