import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Software Architecture Styles · Data Ownership & Splitting a Database — Scene data (no Three.js): per-Step camera
 * and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    "One shared database splitting so Loyalty owns its own tables, with its copy of the drinks kept in step by Ordering's events",
  fallback: {
    image: '/scenes/software-architecture-styles-data-ownership-and-splitting-a-database.svg',
    alt: "Two panels. First, labelled Shared: three services, an orange Ordering, a yellow Supplies and a teal Loyalty, stand above one long slate database slab holding seven tables, coloured by owner. A pink line runs from Loyalty down to Ordering's menu table: a hidden read. Second, labelled Owned: the slab has split in two. Ordering and Supplies stand above cafe.db with their five tables. Loyalty stands above its own loyalty.db holding loyalty_cards, stamped_orders and a drinks copy. A small violet event labelled menu-item-changed travels from Ordering to Loyalty, and an arrow from Loyalty's drinks copy is marked kept in step.",
  },
  initial: {
    camera: { position: [0.5, 4.5, 13], target: [0.5, 1.6, 0] },
    description:
      "Three services stand in a row above one long grey slab, the café's shared database: Ordering in orange, Supplies in yellow and Loyalty in teal. On the slab sit seven small table blocks, coloured by the service that owns them.",
  },
  steps: {
    'who-owns-the-data': {
      camera: { position: [0.5, 4.5, 13], target: [0.5, 1.6, 0] },
      highlight: ['ordering', 'supplies', 'loyalty'],
      keyTerm: 'Data ownership',
      description:
        "Each service lights up with the tables it owns: Ordering's menu, orders and pending stamps; Supplies' recipes and stock; Loyalty's loyalty cards and stamped orders. They all sit on the same slab.",
    },
    'a-shared-database': {
      camera: { position: [-0.5, 4, 10], target: [-0.5, 1.4, 0] },
      highlight: ['hidden-read', 'menu'],
      keyTerm: 'A shared database',
      description:
        "A pink line appears, running from Loyalty down across the slab to Ordering's menu table, which lights up. Loyalty is reading a table it doesn't own, and nothing on Ordering's side shows it.",
    },
    'give-loyalty-its-own-store': {
      camera: { position: [2, 4.5, 12], target: [2, 1.4, 0] },
      highlight: ['loyalty-db', 'loyalty', 'copy'],
      keyTerm: 'A store of its own',
      description:
        "The pink line is gone. Loyalty's two tables slide off the shared slab onto a new slab of their own on the right, and Loyalty moves to stand above it. A third block, Loyalty's own copy of the drinks, appears beside them.",
    },
    'keep-a-copy-in-step': {
      camera: { position: [1.5, 4.5, 12], target: [1.5, 2, 0] },
      highlight: ['event', 'copy', 'ordering'],
      keyTerm: 'Events keep the copy in step',
      description:
        "A small violet event block travels from Ordering towards Loyalty: the menu changed. Ordering and Loyalty's drinks copy light up as the copy is brought up to date. Ordering never touches Loyalty's slab.",
    },
    'the-cost-of-splitting': {
      camera: { position: [1.5, 3.5, 11], target: [1.5, 1, 0.5] },
      highlight: ['lost-event'],
      keyTerm: 'The cost of splitting',
      description:
        "The event block drops to the floor between the two slabs and turns grey: Loyalty was down, the event was sent once and lost, and Loyalty's copy is now out of date. The two slabs can't be joined in one query, either.",
    },
  },
  hotspots: [
    {
      id: 'menu',
      label: "Ordering's menu table",
      explanation: 'Owned by Ordering. At lesson-8-start, Loyalty secretly reads its kind column.',
      position: [-3.6, 0.55, 0],
    },
    {
      id: 'copy',
      label: "Loyalty's drinks copy",
      explanation: 'Loyalty keeps its own list of which items earn a stamp, kept in step by menu-item-changed events.',
      position: [5.6, 0.55, 0],
    },
  ],
});
