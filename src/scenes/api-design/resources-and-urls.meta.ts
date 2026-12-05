import { defineSceneMeta } from '../../lib/scene/types';

/**
 * API Design · Resources & URLs — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title: "The café's menu, orders and customers as a tree of URLs, with each branch lighting up as its path is used",
  fallback: {
    image: '/scenes/api-design-resources-and-urls.svg',
    alt: 'Two panels. First, labelled Verbs: six mismatched blocks lie scattered on the floor, named getMenu, createOrder, getOrder, order_list, deleteOrder and customer/C42/getOrders. Second, labelled Resources: a tree of URLs. A slate root block at the top has three branches, a yellow menu, an orange orders and a teal customers block. Under menu hang latte and flat-white, under orders hang 1 and 3, and under customers hang C7 and C42, with a small orange orders block hanging below C42. The path from the root through orders to order 1 is outlined in bold. To one side, a grey getMenu block stands alone with no branch, marked 404 Not Found.',
  },
  initial: {
    camera: { position: [0, 3.2, 11], target: [0, 2.2, 0] },
    description:
      "A tree of blocks stands on the floor. At the top is the café's API. Three branches hang from it: a yellow block for the menu, an orange block for orders and a teal block for customers.",
  },
  steps: {
    'resources-are-nouns': {
      camera: { position: [0, 3.2, 11], target: [0, 2.2, 0] },
      highlight: ['menu', 'orders', 'customers'],
      keyTerm: 'Resources',
      description:
        "The three branches light up: the menu, the orders and the customers. They're the café's resources, things with names, and each sits at its own address on the tree.",
    },
    'verbs-in-the-urls': {
      camera: { position: [0, 3, 9], target: [0, 1, 1.5] },
      highlight: ['verbs'],
      keyTerm: 'Verbs in the URLs',
      description:
        "The tree fades to a ghost. In front of it lie the first draft's six endpoints, scattered on the floor in different sizes and colours. Nothing joins them, so none of them helps you find the next.",
    },
    'collections-and-items': {
      camera: { position: [-2, 3, 9], target: [-1.2, 2, 0] },
      highlight: ['menu', 'menu-items', 'orders', 'order-items'],
      keyTerm: 'Collections and items',
      description:
        'The tree is solid again. The menu and orders blocks light up as collections, and the smaller blocks hanging under them light up as items: the latte and flat white under the menu, orders 1 and 3 under orders.',
    },
    nesting: {
      camera: { position: [4, 2.5, 8], target: [3.2, 1.6, 0] },
      highlight: ['customers', 'customer-c42', 'nested-orders'],
      keyTerm: 'Nesting',
      description:
        "One branch lights up from top to bottom: customers, then customer C42, then a small orange block hanging under C42, their orders. It's one level deep and no more.",
    },
    'refactor-the-urls': {
      camera: { position: [0, 3.5, 11], target: [0, 1.8, 0.8] },
      highlight: [
        'menu',
        'orders',
        'customers',
        'menu-items',
        'order-items',
        'customer-c7',
        'customer-c42',
        'nested-orders',
      ],
      keyTerm: 'Refactor',
      description:
        'The six scattered endpoints rise from the floor and fly into the tree, each one into the block for the resource it was about. Every branch lights up: every resource now has an address.',
    },
    'try-the-new-urls': {
      camera: { position: [-1.5, 3, 10], target: [-0.8, 2, 0] },
      highlight: ['root', 'orders', 'order-1', 'old-url'],
      keyTerm: 'Old URLs break',
      description:
        'One path lights up from the top, as if typed: the API, then orders, then order 1. To one side, a grey block for the old getMenu URL stands alone with no branch to hang from, so a client asking for it gets 404 Not Found.',
    },
  },
  hotspots: [
    {
      id: 'orders',
      label: 'A collection',
      explanation: 'The orders collection, at /orders.',
      position: [0, 3, 0],
    },
    {
      id: 'nested-orders',
      label: 'A nested collection',
      explanation: "Customer C42's orders, at /customers/C42/orders.",
      position: [3.8, 0.35, 0],
    },
  ],
});
