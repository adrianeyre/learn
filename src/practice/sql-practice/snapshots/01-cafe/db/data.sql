-- The Learn Café's data. The small tables are written out in full; customers, orders and order lines are made
-- by generate_series with a fixed random seed, so every computer gets exactly the same rows.

INSERT INTO suppliers (name, email, phone, city) VALUES
  ('Bean There Roasters',   'orders@beanthere.example',     '0117 496 0101', 'Bristol'),
  ('Green Valley Dairy',    'sales@greenvalley.example',    '01749 496 020', 'Wells'),
  ('Oat & About',           'hello@oatandabout.example',    NULL,            'Leeds'),
  ('Riverside Bakery',      'bread@riverside.example',      '020 7946 0303', 'London'),
  ('Leaf & Kettle',         'tea@leafandkettle.example',    NULL,            'Edinburgh'),
  ('Fresh Fields Grocers',  'orders@freshfields.example',   '0161 496 0505', 'Manchester'),
  ('Sweet Things Syrups',   'trade@sweetthings.example',    '029 2018 0606', 'Cardiff');

INSERT INTO stock (ingredient, quantity, unit, reorder_level, supplier_id, updated_at) VALUES
  ('coffee beans',     18.50, 'kg',   10, 1,    '2026-06-30 18:00:00+00'),
  ('whole milk',       42.00, 'l',    30, 2,    '2026-06-30 18:00:00+00'),
  ('skimmed milk',     12.00, 'l',    10, 2,    '2026-06-30 18:00:00+00'),
  ('oat milk',          9.00, 'l',    12, 3,    '2026-06-30 18:00:00+00'),
  ('soya milk',         6.00, 'l',     6, 3,    '2026-06-30 18:00:00+00'),
  ('almond milk',       4.00, 'l',     5, 3,    '2026-06-30 18:00:00+00'),
  ('croissants',       36.00, 'each', 24, 4,    '2026-06-30 18:00:00+00'),
  ('sourdough loaves',  8.00, 'each',  6, 4,    '2026-06-30 18:00:00+00'),
  ('breakfast tea',   400.00, 'each', 200, 5,   '2026-06-30 18:00:00+00'),
  ('earl grey tea',   150.00, 'each', 100, 5,   '2026-06-30 18:00:00+00'),
  ('peppermint tea',   80.00, 'each', 100, 5,   '2026-06-30 18:00:00+00'),
  ('chai spice mix',    1.20, 'kg',    1, 5,    '2026-06-30 18:00:00+00'),
  ('avocados',         20.00, 'each', 24, 6,    '2026-06-30 18:00:00+00'),
  ('oranges',          60.00, 'each', 50, 6,    '2026-06-30 18:00:00+00'),
  ('cocoa powder',      2.50, 'kg',    1, NULL, '2026-06-30 18:00:00+00'),
  ('vanilla syrup',     3.00, 'each',  4, NULL, '2026-06-30 18:00:00+00');

INSERT INTO menu_items (name, category, price, description, details, available, added_on) VALUES
  ('Flat white', 'coffee', 3.20,
   'Smooth espresso with steamed whole milk and a thin layer of velvety foam.',
   '{"allergens": ["milk"], "vegan": false, "calories": 120, "caffeine_mg": 130, "sizes": ["regular", "large"]}', true, '2024-01-02'),
  ('Latte', 'coffee', 3.30,
   'Espresso with plenty of steamed milk and a little foam on top.',
   '{"allergens": ["milk"], "vegan": false, "calories": 190, "caffeine_mg": 130, "sizes": ["regular", "large"]}', true, '2024-01-02'),
  ('Cappuccino', 'coffee', 3.20,
   'Espresso with steamed milk and a deep layer of foam, dusted with chocolate.',
   '{"allergens": ["milk"], "vegan": false, "calories": 130, "caffeine_mg": 130, "sizes": ["regular", "large"]}', true, '2024-01-02'),
  ('Americano', 'coffee', 2.80,
   'Espresso topped up with hot water for a long black coffee.',
   '{"allergens": [], "vegan": true, "calories": 15, "caffeine_mg": 130, "sizes": ["regular", "large"]}', true, '2024-01-02'),
  ('Espresso', 'coffee', 2.20,
   'A short, strong shot of our house coffee.',
   '{"allergens": [], "vegan": true, "calories": 5, "caffeine_mg": 65}', true, '2024-01-02'),
  ('Mocha', 'coffee', 3.60,
   'Espresso with chocolate sauce and steamed milk, finished with cocoa.',
   '{"allergens": ["milk"], "vegan": false, "calories": 290, "caffeine_mg": 130, "sizes": ["regular", "large"]}', true, '2024-01-02'),
  ('Iced latte', 'coffee', 3.50,
   'Espresso poured over ice and cold milk.',
   '{"allergens": ["milk"], "vegan": false, "calories": 140, "caffeine_mg": 130, "sizes": ["regular", "large"], "served": "cold"}', true, '2025-05-01'),
  ('English breakfast tea', 'tea', 2.50,
   'A strong black tea, served with milk on the side.',
   '{"allergens": [], "vegan": true, "calories": 2, "caffeine_mg": 45, "sizes": ["regular", "large"]}', true, '2024-01-02'),
  ('Earl Grey tea', 'tea', 2.60,
   'Black tea scented with oil of bergamot.',
   '{"allergens": [], "vegan": true, "calories": 2, "caffeine_mg": 40, "sizes": ["regular", "large"]}', true, '2024-01-02'),
  ('Peppermint tea', 'tea', 2.40,
   'Peppermint leaves steeped in hot water. Naturally caffeine free.',
   '{"allergens": [], "vegan": true, "calories": 2, "caffeine_mg": 0, "sizes": ["regular", "large"]}', true, '2024-01-02'),
  ('Chai latte', 'tea', 3.40,
   'Black tea spiced with cinnamon, cardamom and ginger, with steamed milk.',
   '{"allergens": ["milk"], "vegan": false, "calories": 210, "caffeine_mg": 50, "sizes": ["regular", "large"]}', true, '2024-09-01'),
  ('Hot chocolate', 'other drinks', 3.50,
   'Rich chocolate melted into steamed milk, topped with whipped cream.',
   '{"allergens": ["milk"], "vegan": false, "calories": 320, "caffeine_mg": 10, "sizes": ["regular", "large"]}', true, '2024-01-02'),
  ('Fresh orange juice', 'other drinks', 2.90,
   'Oranges squeezed every morning in the café.',
   '{"allergens": [], "vegan": true, "calories": 110, "served": "cold"}', true, '2024-01-02'),
  ('Sparkling elderflower', 'other drinks', 2.40,
   'Light elderflower cordial topped up with sparkling water.',
   '{"allergens": [], "vegan": true, "calories": 90, "served": "cold"}', true, '2025-05-01'),
  ('Croissant', 'bakery', 2.80,
   'A buttery, flaky French pastry, baked every morning.',
   '{"allergens": ["gluten", "milk", "eggs"], "vegan": false, "calories": 270}', true, '2024-01-02'),
  ('Pain au chocolat', 'bakery', 3.00,
   'Flaky pastry rolled around two bars of dark chocolate.',
   '{"allergens": ["gluten", "milk", "eggs", "soya"], "vegan": false, "calories": 300}', true, '2024-01-02'),
  ('Cinnamon bun', 'bakery', 3.20,
   'A soft swirl of dough with cinnamon sugar and a sticky glaze.',
   '{"allergens": ["gluten", "milk", "eggs"], "vegan": false, "calories": 380}', true, '2024-03-01'),
  ('Almond croissant', 'bakery', 3.40,
   'A croissant filled with almond cream and topped with flaked almonds.',
   '{"allergens": ["gluten", "milk", "eggs", "nuts"], "vegan": false, "calories": 420}', true, '2024-03-01'),
  ('Blueberry muffin', 'bakery', 2.90,
   'A light muffin packed with blueberries.',
   '{"allergens": ["gluten", "milk", "eggs"], "vegan": false, "calories": 360}', true, '2024-01-02'),
  ('Bacon roll', 'breakfast', 4.50,
   'Crispy smoked bacon in a soft white roll.',
   '{"allergens": ["gluten"], "vegan": false, "calories": 410}', true, '2024-01-02'),
  ('Avocado toast', 'breakfast', 6.50,
   'Smashed avocado on toasted sourdough with chilli flakes and lime.',
   '{"allergens": ["gluten"], "vegan": true, "calories": 390}', true, '2024-06-01'),
  ('Porridge', 'breakfast', 4.20,
   'Oats cooked with oat milk, topped with banana and honey.',
   '{"allergens": ["oats"], "vegan": false, "calories": 330}', true, '2024-10-01'),
  ('Cheese toastie', 'lunch', 5.80,
   'Mature cheddar melted between slices of toasted sourdough.',
   '{"allergens": ["gluten", "milk"], "vegan": false, "calories": 520}', true, '2024-01-02'),
  ('Tomato soup', 'lunch', 5.20,
   'Roasted tomato and basil soup, served with sourdough bread.',
   '{"allergens": ["gluten", "celery"], "vegan": true, "calories": 280}', true, '2024-10-01'),
  ('Chicken salad wrap', 'lunch', 6.20,
   'Roast chicken, crunchy salad and mayonnaise in a soft wrap.',
   '{"allergens": ["gluten", "eggs", "mustard"], "vegan": false, "calories": 480}', true, '2024-01-02'),
  ('Falafel wrap', 'lunch', 6.00,
   'Falafel, hummus and crunchy salad in a soft wrap.',
   '{"allergens": ["gluten", "sesame"], "vegan": true, "calories": 450}', true, '2025-01-06'),
  ('Carrot cake', 'cakes', 3.75,
   'A moist carrot cake with walnuts and cream cheese frosting.',
   '{"allergens": ["gluten", "milk", "eggs", "nuts"], "vegan": false, "calories": 450}', true, '2024-01-02'),
  ('Chocolate brownie', 'cakes', 3.20,
   'A dense, fudgy chocolate brownie, made without wheat flour.',
   '{"allergens": ["milk", "eggs"], "vegan": false, "calories": 410, "gluten_free": true}', true, '2024-01-02'),
  ('Lemon drizzle cake', 'cakes', 3.40,
   'A light lemon sponge soaked in tangy lemon syrup.',
   '{"allergens": ["gluten", "milk", "eggs"], "vegan": false, "calories": 380}', true, '2024-04-01'),
  ('Pumpkin spice latte', 'coffee', 3.90,
   'Espresso with pumpkin spice syrup and steamed milk. Coming this autumn.',
   '{"allergens": ["milk"], "vegan": false, "calories": 250, "caffeine_mg": 130, "sizes": ["regular", "large"], "seasonal": true}', false, '2026-07-01');

-- From here on the rows are made, not written out. setseed fixes random(), so the same rows come out every time,
-- and each step reads its random numbers from generate_series in order, so nothing depends on the query plan.
SELECT setseed(0.2026) \g /dev/null

-- 5,000 customers. The last 10 joined in July 2026, after the last order, so they haven't ordered anything yet.
CREATE TEMP TABLE customer_draws AS
SELECT i, random() AS r_first, random() AS r_last, random() AS r_phone, random() AS r_phone_no,
       random() AS r_city, random() AS r_points, random() AS r_opt_in, random() AS r_joined
FROM generate_series(1, 5000) AS i;

INSERT INTO customers (name, email, phone, city, loyalty_points, marketing_opt_in, joined_on)
SELECT first_name || ' ' || last_name,
       lower(first_name) || '.' || lower(last_name) || '.' || seq || '@example.com',
       CASE WHEN r_phone < 0.3 THEN NULL ELSE '07700 900' || lpad(floor(r_phone_no * 1000)::text, 3, '0') END,
       (ARRAY['London', 'Manchester', 'Bristol', 'Leeds', 'Glasgow', 'Cardiff', 'Birmingham', 'Brighton'])
         [1 + floor(power(r_city, 1.6) * 8)::int],
       floor(r_points * 600)::int,
       r_opt_in < 0.4,
       joined_on
FROM (
  SELECT d.*, f.first_name, l.last_name,
         CASE WHEN i > 4990 THEN DATE '2026-07-01' + (i - 4991)
              ELSE DATE '2024-01-02' + floor(r_joined * 900)::int END AS joined_on,
         row_number() OVER (ORDER BY CASE WHEN i > 4990 THEN DATE '2026-07-01' + (i - 4991)
                                          ELSE DATE '2024-01-02' + floor(r_joined * 900)::int END, i) AS seq
  FROM customer_draws d
  JOIN LATERAL (SELECT (ARRAY['Sam', 'Alex', 'Priya', 'Tom', 'Aisha', 'Ben', 'Chloe', 'Daniel', 'Ella', 'Finn',
                              'Grace', 'Hassan', 'Isla', 'Jack', 'Kemi', 'Leo', 'Maya', 'Noah', 'Olivia', 'Raj',
                              'Ruby', 'Sofia', 'Theo', 'Zara', 'Amir', 'Bea', 'Callum', 'Dev', 'Erin', 'Fatima',
                              'George', 'Hana', 'Imran', 'Jess', 'Kai', 'Lily', 'Mo', 'Nia', 'Oscar', 'Poppy'])
                       [1 + floor(d.r_first * 40)::int] AS first_name) f ON true
  JOIN LATERAL (SELECT (ARRAY['Smith', 'Jones', 'Patel', 'Williams', 'Brown', 'Taylor', 'Khan', 'Davies', 'Evans',
                              'Wilson', 'Thomas', 'Roberts', 'Johnson', 'Lewis', 'Walker', 'Robinson', 'Wood',
                              'Thompson', 'White', 'Wright', 'Hall', 'Green', 'Hughes', 'Edwards', 'Ali', 'Clarke',
                              'Okafor', 'Murphy', 'Campbell', 'Begum', 'Chen', 'Kelly', 'Moore', 'Martin', 'Jackson',
                              'Shah', 'Morgan', 'Cooper', 'Ward', 'Nowak'])
                       [1 + floor(d.r_last * 40)::int] AS last_name) l ON true
) AS c
ORDER BY seq;

-- About 100,000 orders over the 181 days from 1 January to 30 June 2026: around 500 on a weekday and 680 on a
-- Saturday or Sunday, give or take 15%, between 07:00 and 18:00.
CREATE TEMP TABLE days AS
SELECT d, DATE '2026-01-01' + d AS day,
       round(CASE WHEN extract(isodow FROM DATE '2026-01-01' + d) IN (6, 7) THEN 680 ELSE 500 END
             * (0.85 + random() * 0.3))::int AS n
FROM generate_series(0, 180) AS d;

CREATE TEMP TABLE order_draws AS
SELECT days.d, k, days.day, random() AS r_time, random() AS r_walk_in, random() AS r_customer, random() AS r_channel,
       random() AS r_status, random() AS r_wait, random() AS r_lines
FROM days, generate_series(1, days.n) AS k
ORDER BY days.d, k;

CREATE TEMP TABLE planned_orders AS
SELECT row_number() OVER (ORDER BY ordered_at, d, k) AS order_id, *
FROM (
  SELECT d, k, r_walk_in, r_customer, r_status, r_wait, r_lines,
         date_trunc('second', day + time '07:00' + r_time * interval '11 hours')::timestamptz AS ordered_at,
         CASE WHEN r_channel < 0.6 THEN 'counter' WHEN r_channel < 0.9 THEN 'app' ELSE 'phone' END AS channel
  FROM order_draws
) AS o;

INSERT INTO orders (order_id, customer_id, ordered_at, channel, status, collected_at)
OVERRIDING SYSTEM VALUE
SELECT order_id,
       CASE WHEN channel = 'counter' AND r_walk_in < 0.35 THEN NULL
            ELSE 1 + floor(power(r_customer, 1.5) * 4990)::int END,
       ordered_at,
       channel,
       status,
       CASE WHEN status = 'collected' THEN ordered_at + date_trunc('second', (2 + r_wait * 10) * interval '1 minute') END
FROM (
  SELECT *,
         CASE WHEN order_id > (SELECT count(*) FROM planned_orders) - 5 THEN 'placed'
              WHEN order_id > (SELECT count(*) FROM planned_orders) - 12 THEN 'ready'
              WHEN r_status < 0.02 THEN 'cancelled'
              ELSE 'collected' END AS status
  FROM planned_orders
) AS o
ORDER BY order_id;

SELECT setval(pg_get_serial_sequence('orders', 'order_id'), (SELECT max(order_id) FROM orders)) \g /dev/null

-- 1 to 4 lines an order (most have 1 or 2). Each line picks an item, weighted towards the café's best sellers.
-- The Pumpkin spice latte has a weight of 0: it isn't on sale yet, so nobody has ordered it.
CREATE TEMP TABLE weights (menu_item_id integer, weight numeric);
INSERT INTO weights VALUES
  (1, 12), (2, 14), (3, 10), (4, 8), (5, 4), (6, 4), (7, 3), (8, 6), (9, 3), (10, 2), (11, 3), (12, 4), (13, 3),
  (14, 1), (15, 7), (16, 5), (17, 4), (18, 3), (19, 3), (20, 4), (21, 3), (22, 2), (23, 3), (24, 2), (25, 2),
  (26, 2), (27, 3), (28, 3), (29, 2), (30, 0);

CREATE TEMP TABLE item_ranges AS
SELECT menu_item_id,
       coalesce(sum(weight) OVER (ORDER BY menu_item_id ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0)
         / sum(weight) OVER () AS lo,
       sum(weight) OVER (ORDER BY menu_item_id) / sum(weight) OVER () AS hi
FROM weights
WHERE weight > 0;

CREATE TEMP TABLE line_slots AS
SELECT row_number() OVER (ORDER BY p.order_id, g) AS j, p.order_id
FROM planned_orders AS p,
     generate_series(1, CASE WHEN p.r_lines < 0.55 THEN 1 WHEN p.r_lines < 0.85 THEN 2
                             WHEN p.r_lines < 0.96 THEN 3 ELSE 4 END) AS g;

CREATE TEMP TABLE line_draws AS
SELECT j, random() AS r_item, random() AS r_quantity, random() AS r_size, random() AS r_milk, random() AS r_shot,
       random() AS r_syrup, random() AS r_warm
FROM generate_series(1, (SELECT count(*) FROM line_slots)) AS j;

INSERT INTO order_lines (order_id, menu_item_id, quantity, unit_price, options)
SELECT s.order_id,
       r.menu_item_id,
       CASE WHEN d.r_quantity < 0.85 THEN 1 WHEN d.r_quantity < 0.97 THEN 2 ELSE 3 END,
       m.price,
       jsonb_strip_nulls(jsonb_build_object(
         'size', CASE WHEN m.details ? 'sizes' AND d.r_size < 0.3 THEN 'large' END,
         'milk', CASE WHEN m.details -> 'allergens' ? 'milk' AND m.category <> 'bakery' AND m.category <> 'lunch'
                      AND m.category <> 'cakes' AND m.category <> 'breakfast' THEN
                   CASE WHEN d.r_milk < 0.12 THEN 'oat' WHEN d.r_milk < 0.16 THEN 'soya'
                        WHEN d.r_milk < 0.19 THEN 'almond' WHEN d.r_milk < 0.23 THEN 'skimmed' END END,
         'extra_shot', CASE WHEN m.category = 'coffee' AND m.menu_item_id <> 5 AND d.r_shot < 0.08 THEN true END,
         'syrup', CASE WHEN m.menu_item_id IN (2, 3, 6, 7, 11, 12) THEN
                    CASE WHEN d.r_syrup < 0.05 THEN 'vanilla' WHEN d.r_syrup < 0.08 THEN 'caramel'
                         WHEN d.r_syrup < 0.1 THEN 'hazelnut' WHEN d.r_syrup < 0.1025 THEN 'lavender' END END,
         'warmed', CASE WHEN m.category = 'bakery' AND d.r_warm < 0.3 THEN true END
       ))
FROM line_slots AS s
JOIN line_draws AS d USING (j)
JOIN item_ranges AS r ON d.r_item >= r.lo AND d.r_item < r.hi
JOIN menu_items AS m ON m.menu_item_id = r.menu_item_id
ORDER BY s.j;

DROP TABLE customer_draws, days, order_draws, planned_orders, weights, item_ranges, line_slots, line_draws;
