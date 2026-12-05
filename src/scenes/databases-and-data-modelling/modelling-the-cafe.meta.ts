import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Databases & Data Modelling · Modelling the Café — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture. An ER diagram of the café assembles itself: entity boxes with attribute rows, lines
 * with crow's-foot ends, a join table rising between orders and menu items, and allergens joined the same way.
 */
export default defineSceneMeta({
  title:
    'An ER diagram of the café assembling itself: customers, orders, order lines and menu items joined by crow’s-foot lines, with stock and allergens beside them',
  fallback: {
    image: '/scenes/databases-and-data-modelling-modelling-the-cafe.svg',
    alt: 'An entity-relationship diagram of the café. Along the top, boxes for customers, orders, order_lines, menu_items and stock, each listing its columns. A line joins customers to orders with a single bar at the customers end and a crow’s foot at the orders end, labelled "one-to-many". orders joins order_lines and menu_items joins order_lines the same way, so the join table order_lines turns the many-to-many between orders and menu items into two one-to-manys. menu_items joins stock with a single bar at both ends, labelled "one-to-one". Below menu_items, the join table menu_item_allergens joins menu_items and allergens, each with a crow’s foot at the join table end.',
  },
  initial: {
    camera: { position: [0, 13, 11], target: [0, 0, 0] },
    description: 'An empty floor, ready for the café’s data model.',
  },
  steps: {
    'entities-and-attributes': {
      camera: { position: [0, 12, 10], target: [-1.5, 0, -1] },
      highlight: ['entities'],
      keyTerm: 'Entity and attribute',
      description:
        'Three boxes rise from the floor: customers, orders and menu items. Each is an entity, and the thin rows under each box are its attributes, such as name and email.',
    },
    relationships: {
      camera: { position: [0, 12, 10], target: [-1.5, 0, -1] },
      highlight: ['links'],
      keyTerm: 'Relationship',
      description:
        'Lines appear between the boxes: customers to orders, and orders straight to menu items. Each line is a relationship, and the question is how many go with how many.',
    },
    'one-to-many-in-tables': {
      camera: { position: [1, 11, 9], target: [1, 0, -1] },
      highlight: ['customer-orders', 'stock'],
      keyTerm: 'One-to-many',
      description:
        'The customers end of the first line gets a single bar and the orders end a three-pronged crow’s foot: one customer, many orders. A stock box appears beside menu items, joined with single bars at both ends: one-to-one.',
    },
    'many-to-many-join-tables': {
      camera: { position: [0, 10, 8], target: [0, 0, -1.5] },
      highlight: ['order-lines'],
      keyTerm: 'Join table',
      description:
        'The direct line between orders and menu items disappears: neither table can hold a many-to-many. An order lines box rises between them, and two one-to-many lines meet at it, each crow’s foot at the join table end.',
    },
    'add-allergens': {
      camera: { position: [5, 10, 9], target: [5, 0, 1] },
      highlight: ['allergens'],
      keyTerm: 'Many-to-many',
      description:
        'Below menu items, a join table for allergens rises, and an allergens box beside it. Two lines meet at the join table, each with a crow’s foot at its end: many allergens per item, many items per allergen.',
    },
    'er-diagrams': {
      camera: { position: [0, 14, 10], target: [0, 0, 0] },
      highlight: ['ends'],
      keyTerm: 'ER diagram',
      description:
        'The whole diagram glows end to end: seven boxes and six lines, every line end marked with a bar for one or a crow’s foot for many.',
    },
    'modelling-in-practice': {
      camera: { position: [0, 13, 11], target: [0, 0, 0] },
      highlight: [],
      keyTerm: 'Data model',
      description:
        'The finished model of the café: customers place orders, orders and menu items meet in order lines, each menu item has one stock count, and allergens join menu items through their own join table.',
    },
  },
  hotspots: [],
});
