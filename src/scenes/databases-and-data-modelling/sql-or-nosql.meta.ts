import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Databases & Data Modelling · SQL or NoSQL? — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. The same order three ways, side by side: linked tables on the left, a document (a
 * receipt with nested lines) in the middle, and a key-value peg with a sealed bag on the right.
 */
export default defineSceneMeta({
  title: 'The same café order kept three ways: as linked tables, as one JSON document and as a key-value pair',
  fallback: {
    image: '/scenes/databases-and-data-modelling-sql-or-nosql.svg',
    alt: 'Order 14 shown three ways, side by side. On the left, relational: four small tables, orders, customers, order_lines and menu_items, joined by lines between their keys. In the middle, a document: one JSON receipt with id 14, placed_at, a nested customer with name Chris Patel and email, and a list of two lines, 2 Lattes and 2 Cheese Toasties. On the right, key-value: a peg labelled order:14 with a sealed bag hanging from it, marked "found by key only". Under each, a caption: tables keep each fact once and answer any question; documents are read whole but copy data; key-value is fastest by key but cannot look inside. An arrow runs from the tables to the document, labelled "copied from the source of truth". A box at the bottom sums up the choice: linked data that must stay right, relational (SQLite, PostgreSQL); read and written as one whole, document (MongoDB, JSON columns); looked up by one key, fast, key-value (Redis).',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.5, 0] },
    description:
      'Three empty pads on the floor, side by side: one on the left, one in the middle and one on the right.',
  },
  steps: {
    'three-ways': {
      camera: { position: [0, 7, 11], target: [0, 0.5, 0] },
      highlight: ['tables', 'document', 'peg'],
      keyTerm: 'Relational, document, key-value',
      description:
        'The same order appears three times: four small linked tables on the left, one tall receipt in the middle, and a coat peg with a sealed bag on the right.',
    },
    'documents-in-sqlite': {
      camera: { position: [0, 5, 8], target: [0, 0.8, 0] },
      highlight: ['document', 'collection'],
      keyTerm: 'Document',
      description:
        'The receipt in the middle glows: one piece holding the order, its customer and its lines. More receipts stack up behind it, a collection of order documents.',
    },
    'query-documents': {
      camera: { position: [0, 4.5, 7], target: [0, 0.8, 0] },
      highlight: ['lines'],
      keyTerm: '->> and json_each',
      description:
        'A thin teal path reaches into the receipt and lights up its two nested lines, one at a time, as json_each turns them into rows.',
    },
    'document-trade-offs': {
      camera: { position: [-2, 5, 8.5], target: [-2, 0.6, 0] },
      highlight: ['email', 'copies'],
      keyTerm: 'Copies',
      description:
        'In the customers table on the left, the email chip turns yellow: changed in one place. On every receipt in the middle, the pink email copy stays as it was.',
    },
    'key-value': {
      camera: { position: [3.5, 4.5, 7.5], target: [3.5, 1, 0] },
      highlight: ['peg'],
      keyTerm: 'Key-value',
      description:
        'On the right, a second peg appears with its own bag: two baskets, each hung on a numbered key. A bag is fetched by its key without opening any other.',
    },
    'decision-guide': {
      camera: { position: [0, 7, 11], target: [0, 0.5, 0] },
      highlight: ['pads'],
      keyTerm: 'Choose for the job',
      description:
        'The three pads light up in turn: tables for linked data that must stay right, documents for things read whole, key-value for fast lookups by one key.',
    },
    'use-more-than-one': {
      camera: { position: [-1, 6, 10], target: [-1, 0.5, 0] },
      highlight: ['tables', 'arrow'],
      keyTerm: 'One source of truth',
      description:
        'The tables on the left glow as the source of truth. A white arrow runs from them to the receipts in the middle: the documents are copies made from the tables.',
    },
  },
  hotspots: [],
});
