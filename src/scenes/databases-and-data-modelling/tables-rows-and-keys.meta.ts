import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Databases & Data Modelling · Tables, Rows & Keys — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture. An orders table fills with rows, its primary key column glows, and a foreign key line
 * reaches across to the customers table; a bad row is turned away, and an order for nobody is stopped by the switch.
 */
export default defineSceneMeta({
  title:
    'The café’s orders table filling with rows, its primary key column glowing, and a foreign key line reaching across to the customers table',
  fallback: {
    image: '/scenes/databases-and-data-modelling-tables-rows-and-keys.svg',
    alt: 'Two tables side by side. On the left, orders, with columns id, customer_id and placed_at; the id column is purple and marked PK, and the customer_id column is orange and marked FK. On the right, customers, with columns id, name and email; its id column is purple and marked PK. An arrow runs from order 14’s customer_id, 5, across to customer 5, Chris Patel. Below the orders table, a pink row for customer 99 is stopped by a red cross, with the label "FOREIGN KEY constraint failed", next to a switch labelled "PRAGMA foreign_keys = ON".',
  },
  initial: {
    camera: { position: [0, 8, 10], target: [0, 0, 0] },
    description: 'Two empty tables lie on the floor, side by side: orders on the left and customers on the right.',
  },
  steps: {
    'tables-rows-and-columns': {
      camera: { position: [0, 8, 10], target: [0, 0, 0] },
      highlight: ['orders-rows'],
      keyTerm: 'Table, row, column',
      description:
        'Rows slide into both tables, one by one. Every row in a table has the same three columns: id, customer_id and placed_at in orders; id, name and email in customers.',
    },
    'data-types': {
      camera: { position: [-2.5, 6, 7], target: [-2.5, 0, 0] },
      highlight: ['types'],
      keyTerm: 'Data type',
      description:
        'The columns of the orders table take on colours by type: the two whole-number columns turn teal, for INTEGER, and the time column turns yellow, for TEXT.',
    },
    'primary-keys': {
      camera: { position: [0, 7, 8], target: [0, 0, 0] },
      highlight: ['primary-keys'],
      keyTerm: 'Primary key',
      description:
        'The id column of each table turns purple and glows: every row’s own number, never shared and never empty.',
    },
    'foreign-keys': {
      camera: { position: [0, 7, 8.5], target: [0, 0, 0] },
      highlight: ['foreign-key', 'link'],
      keyTerm: 'Foreign key',
      description:
        'The customer_id column in orders turns orange. A line reaches from one order’s customer_id across to the matching row in customers, linking the two without copying anything.',
    },
    constraints: {
      camera: { position: [-2.5, 6, 8], target: [-2.5, 0, 1] },
      highlight: ['bad-row'],
      keyTerm: 'Constraint',
      description:
        'A pink row slides towards the orders table and stops at its edge, turned away. A row that breaks a rule never gets in.',
    },
    'sqlite-foreign-key-switch': {
      camera: { position: [0, 7, 9], target: [0, 0, 0.5] },
      highlight: ['ghost-row', 'switch'],
      keyTerm: 'PRAGMA foreign_keys',
      description:
        'The yellow switch in front is down. A grey row for customer 99 slips into orders, and its line reaches across towards customers but ends in nothing.',
    },
    'switch-it-on-in-the-code': {
      camera: { position: [0, 7, 9], target: [0, 0, 0.5] },
      highlight: ['switch', 'link'],
      keyTerm: 'Foreign keys on',
      description:
        'The yellow switch flips up, for every connection. The row for customer 99 is pushed back out, and only orders with a real customer stay, each line reaching a real row.',
    },
  },
  hotspots: [],
});
