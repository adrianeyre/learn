import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SQL & PostgreSQL · Why Databases? — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. A pile of daily order files on the left gives way to a PostgreSQL server on the right, with six
 * tables in front of it, inside a Docker container, and clients (the till, the app and psql) connecting to it.
 */
export default defineSceneMeta({
  title:
    'A pile of daily order files beside a PostgreSQL server in a Docker container, with its six tables and the clients that connect to it',
  fallback: {
    image: '/scenes/sql-and-postgresql-why-databases.svg',
    alt: 'Two halves. On the left, "Files": a pile of CSV files, one per day, with notes saying the same email is copied onto many lines, counting needs column numbers, and two people saving at once lose a change. On the right, "A database": a teal Docker container holding a purple PostgreSQL server, with six tables in front of it, customers, menu_items, orders, order_lines, stock and suppliers. An order row points to a customer row by customer_id. Three clients connect to the server: the till, the café app, and a laptop running psql showing the prompt cafe=# and the query SELECT count(*) FROM orders; with the answer 99977.',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
    description:
      'On the left, a pile of flat orange sheets: one CSV file of orders for each day. On the right, an empty space where the café’s database will be.',
  },
  steps: {
    'orders-in-files': {
      camera: { position: [-3.5, 4.5, 7], target: [-3.5, 0.4, 0] },
      highlight: ['files'],
      keyTerm: 'CSV files',
      description:
        'The pile of files lights up: one sheet for every day since January. Each sheet is a list of order lines, with the customer’s name and email written on every line.',
    },
    'where-files-hurt': {
      camera: { position: [-3.5, 4.5, 7], target: [-3.5, 0.4, 0] },
      highlight: ['copies', 'files'],
      keyTerm: 'Copies everywhere',
      description:
        'Pink marks light up across many sheets: the same customer’s email, copied again and again. Two hands reach for the same sheet at once, and one change is lost.',
    },
    'what-a-database-is': {
      camera: { position: [3, 5, 8], target: [3, 0.8, 0] },
      highlight: ['server'],
      keyTerm: 'Database server',
      description:
        'A purple server appears on the right. Everything now goes through it: it stores the data, checks the rules, and answers questions for anyone who asks.',
    },
    'relational-databases': {
      camera: { position: [3, 6, 8], target: [3, 0.3, 1.5] },
      highlight: ['tables', 'link'],
      keyTerm: 'Tables',
      description:
        'Six flat tables slide out in front of the server: customers, menu_items, orders, order_lines, stock and suppliers. A line joins an order to its customer by customer_id, so the customer’s details are stored once.',
    },
    sql: {
      camera: { position: [1, 5, 9], target: [2, 0.6, 1] },
      highlight: ['query'],
      keyTerm: 'SQL',
      description:
        'A yellow query travels from the left to the server, saying what it wants, not how to find it. The server sends a small answer back.',
    },
    'postgresql-and-psql': {
      camera: { position: [3, 5, 9], target: [3, 0.6, 0.5] },
      highlight: ['server', 'clients'],
      keyTerm: 'PostgreSQL and psql',
      description:
        'The server is PostgreSQL. Three clients stand around it and connect to it at once: the till, the café app, and a laptop running psql.',
    },
    'start-and-connect': {
      camera: { position: [3, 6, 10], target: [3, 0.6, 0] },
      highlight: ['container'],
      keyTerm: 'Docker',
      description:
        'A see-through teal box closes around the server and its tables: the Docker container. A small block beside it, the volume, keeps the data when the container stops.',
    },
    'first-questions': {
      camera: { position: [5.5, 4, 7], target: [4.5, 0.6, 0.5] },
      highlight: ['psql', 'query'],
      keyTerm: 'cafe=#',
      description:
        'The laptop running psql lights up and sends a query into the container. The answer comes straight back: 99,977 orders, counted in a moment.',
    },
  },
  hotspots: [],
});
