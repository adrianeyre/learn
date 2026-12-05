import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Databases & Data Modelling · Indexes — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. A long table of orders is scanned row by row; then a short, wide B-tree index rises behind it and
 * a search drops straight down the tree to one customer's rows. Later shots show a composite key, an automatic
 * index, the extra work an insert does, and the index joining the schema.
 */
export default defineSceneMeta({
  title:
    'A full table scan walking every row of the café’s orders, then a B-tree index jumping straight to one customer’s rows',
  fallback: {
    image: '/scenes/databases-and-data-modelling-indexes.svg',
    alt: 'On the left, labelled SCAN orders, a long column of order rows with a yellow arrow running past every one, and three pink rows for customer 42 scattered among them. On the right, labelled SEARCH orders USING INDEX, a tree: one root box, three branch boxes and nine leaf boxes in sorted order; a purple path runs from the root through one branch to the leaf for customer 42, whose entries sit side by side and point at the three pink rows. A note under the tree says "Every insert also writes the index".',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 1, 0] },
    description: 'The café’s orders lie on the floor as one long row of blocks.',
  },
  steps: {
    'a-full-table-scan': {
      camera: { position: [0, 7, 11], target: [0, 0.5, 1] },
      highlight: ['rows', 'scanner'],
      keyTerm: 'Full table scan',
      description:
        'A yellow marker walks past every order, one after another, from the first to the last. Only three of them, in pink, belong to customer 42, scattered along the row.',
    },
    'what-an-index-is': {
      camera: { position: [0, 6, 12], target: [0, 1.5, 0] },
      highlight: ['tree'],
      keyTerm: 'B-tree index',
      description:
        'Behind the orders, a tree rises: one root, three branches and nine leaves. The leaves hold every customer_id in sorted order, so customer 42’s entries sit side by side.',
    },
    'scan-to-search': {
      camera: { position: [0, 6, 11], target: [0, 1.5, 0] },
      highlight: ['path', 'matches'],
      keyTerm: 'SEARCH',
      description:
        'The yellow marker is gone. A purple path drops from the root, through one branch, to one leaf, and from there straight to the three pink orders. No other row is touched.',
    },
    'composite-indexes': {
      camera: { position: [0, 5, 8], target: [0, 1, -1.5] },
      highlight: ['second-column'],
      keyTerm: 'Composite index',
      description:
        'Each leaf grows a yellow block on top: the second column, placed_at. Within a customer, the entries are already in time order, so no sort is needed.',
    },
    'indexes-you-already-have': {
      camera: { position: [-3, 6, 11], target: [-3, 1, 0] },
      highlight: ['auto-index'],
      keyTerm: 'Automatic index',
      description:
        'A smaller teal tree stands on the left: the index SQLite made by itself for the UNIQUE email column. Nobody typed CREATE INDEX for it.',
    },
    'the-cost-of-an-index': {
      camera: { position: [2, 6, 11], target: [2, 1, 0] },
      highlight: ['new-row', 'new-entry'],
      keyTerm: 'Cost on writes',
      description:
        'A new orange order lands at the end of the table, and at the same moment an orange entry is squeezed into the right leaf of the tree. Every insert writes twice: once to the table and once to each index.',
    },
    'make-it-part-of-the-schema': {
      camera: { position: [0, 7, 12], target: [0, 1, 0] },
      highlight: ['schema'],
      keyTerm: 'Migration',
      description:
        'A purple base slides under the tree: the index is now part of the café’s schema, built by a migration in every copy of the database, with a test that checks it’s used.',
    },
  },
  hotspots: [],
});
