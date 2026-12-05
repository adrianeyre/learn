import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Databases & Data Modelling · Normalisation — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. One wide sheet of order rows colours its columns by what they describe, shows its
 * anomalies, then splits into orders, menu items, order lines and customers, linked by foreign keys.
 */
export default defineSceneMeta({
  title:
    'The café’s wide spreadsheet of orders splitting, one normal form at a time, into customers, menu items, orders and order lines',
  fallback: {
    image: '/scenes/databases-and-data-modelling-normalisation.svg',
    alt: 'At the top, one wide table, order_sheet, with columns order_id, placed_at, customer_name, customer_email, item, category, price_pence and quantity; Priya’s email is repeated on three rows. Arrows lead down to four small tables: customers (id, name, email), orders (id, customer_id, placed_at), menu_items (id, name, category, price_pence) and order_lines (order_id, menu_item_id, quantity, price_pence). Lines join order_lines to orders and menu_items, and orders to customers. Labels say "1NF: one value per cell and a key", "2NF: depend on the whole key" and "3NF: nothing but the key".',
  },
  initial: {
    camera: { position: [0, 9, 9], target: [0, 0, 0] },
    description: 'The floor is empty, ready for the café’s old spreadsheet of orders.',
  },
  steps: {
    'one-wide-table': {
      camera: { position: [0, 8, 8], target: [0, 0, 0] },
      highlight: ['sheet'],
      keyTerm: 'Denormalised table',
      description:
        'One wide table of white cells slides in: eight columns, one row for every item on every order. Every row repeats its order, its customer and its item.',
    },
    anomalies: {
      camera: { position: [0, 7, 8], target: [0, 0, 0.5] },
      highlight: ['anomalies'],
      keyTerm: 'Anomaly',
      description:
        'The columns take on colours: orange for the order, purple for the customer, teal for the item and yellow for the quantity. One customer email turns pink, now different from her other rows, and a pink row for a new menu item hovers outside the sheet, unable to get in.',
    },
    'first-normal-form': {
      camera: { position: [0, 8, 8], target: [0, 0, 0] },
      highlight: ['key'],
      keyTerm: 'First normal form',
      description:
        'Every cell holds one value. The order_id and item columns glow together: as a pair, they pick out every row, so they are the sheet’s key.',
    },
    'second-normal-form': {
      camera: { position: [0, 10, 9], target: [0, 0, 0] },
      highlight: ['menu-items', 'order-lines'],
      keyTerm: 'Second normal form',
      description:
        'The teal item columns lift out to the right and shrink to one row per item: a menu items table. The quantity moves to a new order lines table at the front, with the two keys. The order and customer columns move to the back left, one row per order.',
    },
    'third-normal-form': {
      camera: { position: [-2, 10, 9], target: [-2, 0, 0] },
      highlight: ['customers'],
      keyTerm: 'Third normal form',
      description:
        'The purple customer columns lift out of the orders table into a customers table of their own, one row per customer. An orange customer_id column takes their place in orders.',
    },
    'normalise-in-one-transaction': {
      camera: { position: [0, 11, 9], target: [0, 0, 0] },
      highlight: ['links', 'transaction'],
      keyTerm: 'One transaction',
      description:
        'White lines join the four tables: order lines to orders and to menu items, and orders to customers. A pale yellow floor under all four shows they were filled in one transaction, all or nothing.',
    },
    'when-to-denormalise': {
      camera: { position: [-3, 8, 7], target: [-3, 0, -1] },
      highlight: ['copy'],
      keyTerm: 'Deliberate denormalisation',
      description:
        'A see-through orange column appears on the orders table: a total kept on purpose, rebuilt from the order lines, which stay the one source of truth.',
    },
  },
  hotspots: [],
});
