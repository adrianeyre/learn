-- Find a customer's orders without reading every order (Lesson 6). The columns are in this order on purpose:
-- customer_id first, to jump to one customer, then placed_at, so their orders are already sorted by time.
CREATE INDEX orders_by_customer ON orders (customer_id, placed_at);
