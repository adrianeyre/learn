import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Databases & Data Modelling · Querying with SQL — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture. An orders table and a customers table: rows are filtered and sorted, the two tables
 * slide together on a JOIN with matching rows lighting up and Zara's row falling away, a LEFT JOIN brings her back
 * with an empty cell, and GROUP BY stacks the joined rows into one pile per customer.
 */
export default defineSceneMeta({
  title:
    'Two café tables sliding together on a JOIN: matching rows light up, a customer with no orders falls away, and GROUP BY stacks the rows into one pile per customer',
  fallback: {
    image: '/scenes/databases-and-data-modelling-querying-with-sql.svg',
    alt: 'Two tables side by side. On the left, orders: six rows, each with an order id and a customer_id. On the right, customers: Priya, Sam, Tom and Zara, each in a different colour. Lines join each order to its customer, and the joined rows are lit up. Zara’s row has no line and is crossed out under the label "JOIN: no match, falls away"; beside it, the label "LEFT JOIN: kept, order is NULL". Below, a bar chart labelled "GROUP BY customer, count(orders.id)" shows Priya 2, Sam 2, Tom 2 and Zara 0.',
  },
  initial: {
    camera: { position: [0, 9, 10], target: [0, 0, 0] },
    description:
      'Two tables lie apart on the floor: orders on the left, six rows, and customers on the right, four rows.',
  },
  steps: {
    'select-columns': {
      camera: { position: [-3, 7, 8], target: [-3, 0, 0] },
      highlight: ['columns'],
      keyTerm: 'SELECT',
      description:
        'In the orders table, the two chosen columns light up, and the third column sinks out of the answer: SELECT picks the columns.',
    },
    where: {
      camera: { position: [-3, 7, 8], target: [-3, 0, 0] },
      highlight: ['kept-rows'],
      keyTerm: 'WHERE',
      description:
        'Two of the six order rows sink into the floor, and the four that match the condition stay: WHERE picks the rows.',
    },
    'order-by-and-limit': {
      camera: { position: [-3, 7, 8], target: [-3, 0, 0] },
      highlight: ['sorted'],
      keyTerm: 'ORDER BY and LIMIT',
      description:
        'All six rows are back. They slide into a new order, sorted by customer, and the first row glows: LIMIT 1 would keep just that one.',
    },
    'inner-join': {
      camera: { position: [0, 8, 9], target: [0, 0, 0] },
      highlight: ['matches'],
      keyTerm: 'JOIN',
      description:
        'The customers table slides across to meet the orders. Each order row gains its customer’s coloured cell and lights up. Zara’s row in customers has no match, and falls away.',
    },
    'left-join': {
      camera: { position: [0, 8, 9], target: [0, 0, 0] },
      highlight: ['zara'],
      keyTerm: 'LEFT JOIN',
      description:
        'Zara’s row comes back. Below the orders, a new row appears for her, with a grey see-through cell where her order would be: NULL.',
    },
    aggregates: {
      camera: { position: [0, 8, 9], target: [0, 0, 1] },
      highlight: ['total'],
      keyTerm: 'Aggregate',
      description:
        'All the joined rows slide together into one tall block: count and sum squash many rows into one value.',
    },
    'group-by': {
      camera: { position: [0, 8, 9], target: [0, 0, 1] },
      highlight: ['groups'],
      keyTerm: 'GROUP BY',
      description:
        'The block splits into one pile per customer, in each customer’s colour: two orders each for Priya, Sam and Tom, and a flat, empty spot for Zara, counted as 0.',
    },
    'reports-test-first': {
      camera: { position: [0, 8, 10], target: [0, 0, 1] },
      highlight: ['tests'],
      keyTerm: 'Tested reports',
      description:
        'A row of seven teal lights rises beside the piles, one for each test of the café’s reports, all passing.',
    },
  },
  hotspots: [],
});
