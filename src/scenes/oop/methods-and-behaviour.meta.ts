import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Object-Oriented Programming · Methods & Behaviour — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture. An order's lines sit on an open grey tray as orange cubes, and four pink
 * function blocks (add_item, order_total, vat_included, receipt) reach into it with pink rods. A see-through violet
 * Order shell rises round the tray, the functions move onto its front as teal method buttons (add, total, vat), a
 * yellow front-desk block (the class method from_words) sends out a new small order, a slate tool on the side wall
 * is the static method parse_word, and teal messages fly from an orange caller to the buttons, while one pink rod
 * from the receipt still reaches over the top into the lines.
 */
export default defineSceneMeta({
  title:
    'A café order that stops being a tray other code reaches into and becomes an Order object that receives messages, add, total and vat, through methods on its front',
  fallback: {
    image: '/scenes/oop-methods-and-behaviour.svg',
    alt: 'Two panels. First, "lesson-3-start": an open grey tray labelled order["lines"] holds three orange line cubes, and four pink function blocks, add_item, order_total, vat_included and receipt, each reach into the tray with a pink arrow. Second, "lesson-3-done": the tray is inside a violet box labelled Order, with three teal buttons on its front, add, total and vat. An orange caller sends teal message arrows to the buttons: order.add(latte, 2) and order.total(). A yellow block on the left labelled "@classmethod from_words" points at a new small Order, and a slate tool on the side labelled "@staticmethod parse_word" hangs on the box. One pink arrow from receipt still reaches over the top of the box into the lines, labelled "order.lines: tidied in Lesson 4".',
  },
  initial: {
    camera: { position: [0, 6, 10.5], target: [0, 0.6, 0] },
    description:
      "A café order: an open grey tray holding three orange cubes, its lines. That's all a dictionary is: data, with nothing to look after it.",
  },
  steps: {
    'functions-that-reach-in': {
      camera: { position: [0, 6.5, 9.5], target: [0, 0.6, 0] },
      highlight: ['functions', 'rods'],
      keyTerm: 'Reaching in',
      description:
        'Four pink function blocks stand round the tray: add_item, order_total, vat_included and receipt. Each reaches into the tray with a pink rod, so each one knows how the lines are stored.',
    },
    'methods-belong-to-a-class': {
      camera: { position: [2.5, 5, 8.5], target: [0, 0.9, 0] },
      highlight: ['order'],
      keyTerm: 'Method',
      description:
        'A violet Order shell rises round the tray. The lines now belong to an object, and the functions that work on them can belong to it too, as methods called with a dot.',
    },
    'move-the-functions-onto-order': {
      camera: { position: [0, 4.5, 8], target: [0, 0.9, 0] },
      highlight: ['buttons'],
      keyTerm: 'Instance methods',
      description:
        "The pink functions shrink into three teal buttons on the Order's front: add, total and vat. Their rods are gone; only the Order touches its own lines now.",
    },
    'class-methods': {
      camera: { position: [-3, 4.5, 8], target: [-2.5, 0.8, 0] },
      highlight: ['from-words', 'new-order'],
      keyTerm: 'Class method',
      description:
        'A yellow front desk stands beside the Order: the class method from_words. It works on the class, not one order, and sends out a brand-new small Order built from words such as latte=2.',
    },
    'static-methods': {
      camera: { position: [3.5, 4, 6.5], target: [1.6, 0.9, 0] },
      highlight: ['parse-word'],
      keyTerm: 'Static method',
      description:
        "A slate tool hangs on the Order's side wall: the static method parse_word. It needs no order and no class, only a word, but it belongs with orders, so it lives here.",
    },
    'tell-dont-ask': {
      camera: { position: [0, 5.5, 10], target: [0, 0.8, 0.8] },
      highlight: ['messages', 'receipt-rod'],
      keyTerm: "Tell, don't ask",
      description:
        "An orange caller sends teal messages to the Order's buttons, add and total, and the Order does the work. One pink rod remains: the receipt still reaches over the top into order.lines, which the next Lesson tidies up.",
    },
  },
  hotspots: [],
});
