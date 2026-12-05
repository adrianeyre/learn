-- Loyalty points for every customer (Lesson 9). An "expand" change: adding a column with a default doesn't break
-- any code that already reads or writes customers, so it is safe to run while the tills are still taking orders.
ALTER TABLE customers ADD COLUMN loyalty_points INTEGER NOT NULL DEFAULT 0 CHECK (loyalty_points >= 0);
