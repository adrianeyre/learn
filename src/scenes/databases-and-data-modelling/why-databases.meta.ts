import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Databases & Data Modelling · Why Databases? — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. The café's orders start as one sheet of rows that two tills fight over, then gather into
 * one database that the tills and the manager's laptop all share.
 */
export default defineSceneMeta({
  title:
    'The Learn Café’s orders kept on one sheet that two tills overwrite, gathered into one database that the tills and the manager’s laptop share safely',
  fallback: {
    image: '/scenes/databases-and-data-modelling-why-databases.svg',
    alt: 'Two panels. First, "A file": a sheet called orders.csv with rows on it, and two tills each holding their own copy. Till 1’s new order, a Latte, falls away with a cross on it, because Till 2 saved its copy last. A manager’s laptop has an arrow walking along every row to count Lattes, and one row is pink, marked "two?". Second, "A database": the same rows sit inside a purple database called cafe.db. Both tills and the laptop are joined to it by lines, and both new orders, 28 and 29, are inside. Four labels surround it: queries, constraints, transactions and sharing.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.4, 0] },
    description:
      'The Learn Café’s back office. On the left lies a white sheet covered in rows: the orders file. Two orange tills stand in front of it. On the right is an empty space where a database will go.',
  },
  steps: {
    'orders-in-a-file': {
      camera: { position: [-3, 5, 6.5], target: [-3, 0.2, 0] },
      highlight: ['sheet'],
      keyTerm: 'CSV file',
      description:
        'The camera moves in on the sheet. Each row is one item on one order, and the rows with the same customer repeat her name and email again and again.',
    },
    'set-up-the-practice-repository': {
      camera: { position: [0, 7, 11], target: [0, 0.4, 0] },
      highlight: ['database'],
      keyTerm: 'Practice Repository',
      description:
        'A purple database appears on the right, built from the same rows as the sheet: the café’s practice repository builds it as one file, cafe.db.',
    },
    'two-tills-one-file': {
      camera: { position: [-3, 6, 8], target: [-3, 0.4, 1] },
      highlight: ['tills', 'lost-order'],
      keyTerm: 'Lost write',
      description:
        'Each till lifts its own copy of the sheet. Till 1 adds a yellow order and saves; then Till 2 saves its copy over the top, and Till 1’s yellow order falls away. No alarm sounds.',
    },
    'asking-questions': {
      camera: { position: [-3, 6, 7], target: [-3, 0.2, -1] },
      highlight: ['laptop', 'pointer'],
      keyTerm: 'Query',
      description:
        'The manager’s teal laptop asks how many Lattes were sold. A yellow pointer has to walk along every row of the sheet to add them up, one row at a time.',
    },
    'keeping-the-data-right': {
      camera: { position: [-3, 5, 6.5], target: [-3, 0.2, 0] },
      highlight: ['bad-row'],
      keyTerm: 'Consistency',
      description:
        'One row turns pink: a quantity written as the word two. The sheet accepts it without a murmur, just as it accepts an email changed on one row but not the others.',
    },
    'what-a-database-adds': {
      camera: { position: [2, 6.5, 9], target: [2.5, 0.8, 0] },
      highlight: ['database', 'features'],
      keyTerm: 'Database management system',
      description:
        'The rows lift off the sheet and file into the purple database. Four small blocks circle it: queries, constraints, transactions and sharing. The pink row is turned away at the door.',
    },
    'meet-sqlite': {
      camera: { position: [0.5, 7, 10], target: [1, 0.4, 0.5] },
      highlight: ['database', 'links'],
      keyTerm: 'SQLite',
      description:
        'Both tills and the laptop are joined to the one database by white lines. Each till’s new order goes straight in, and both are kept. The database is a single file the café’s programs open directly.',
    },
  },
  hotspots: [],
});
