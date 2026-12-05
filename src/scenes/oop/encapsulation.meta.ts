import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Object-Oriented Programming · Encapsulation — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. A latte MenuItem (an orange block with a yellow price tag) stands on the left, and an
 * Order (a grey tray holding two orange latte cubes) on the right. Pink bad values, a price of -50 and a quantity
 * of 0, drop straight in. Yellow rule plates appear under both, see-through violet shells close round them, teal
 * gates (the price setter and Order.add) bounce the bad values out onto the floor, a pink cube slips in through the
 * back past a slate underscore marker (Python trusts the caller), and finally the two lattes merge into one stack
 * inside the Order while an orange receipt outside carries on, asking through a teal message.
 */
export default defineSceneMeta({
  title:
    'A menu item and an order gain a protective shell: requests come in through checked methods, a negative price and a zero quantity bounce off, and the inside of the order changes without its callers noticing',
  fallback: {
    image: '/scenes/oop-encapsulation.svg',
    alt: 'Two panels. First, "lesson-4-start": an orange MenuItem block for a latte with a pink tag reading "price = -50", and an open grey Order tray holding three cubes, "latte x1", "latte x1" and a pink "latte x0". Pink arrows show the bad values going straight in, and a caption reads "Anything gets in". Second, "lesson-4-done": both are inside violet shells. A teal gate on the MenuItem labelled "@price.setter" bounces a pink "-50" ball away with the words "ValueError: a price can\'t be negative: -50", and a teal gate on the Order labelled "add" bounces a pink "0" ball away with "order at least 1". Inside the Order, a private dictionary labelled "_quantities" holds one "latte: 2" stack. Outside, an orange receipt asks through a teal arrow labelled "lines()" and prints "Latte x2 £6.40". At the back of the MenuItem a small dashed gap labelled "_price: a request, not a lock" lets a pink dot through.',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 0.6, 0] },
    description:
      'A latte MenuItem, an orange block with a yellow price tag, stands on the left. An Order, a grey tray holding two latte cubes, stands on the right. Nothing surrounds either of them.',
  },
  steps: {
    'holes-in-the-shell': {
      camera: { position: [0, 6.5, 10], target: [0, 0.6, 0] },
      highlight: ['bad-values'],
      keyTerm: 'No checks',
      description:
        'Two pink bad values drop straight in: a price of -50 lands on the latte, and a quantity of 0 lands in the order as a new line. Nothing checks them, so both are accepted.',
    },
    invariants: {
      camera: { position: [0, 7, 10], target: [0, 0.4, 0] },
      highlight: ['rules', 'shells'],
      keyTerm: 'Invariant',
      description:
        'Yellow plates slide under both objects: the rules that must always hold, a price is never negative and every line has at least 1. See-through violet shells close round each one, so changes must come in through a door.',
    },
    'properties-guard-the-price': {
      camera: { position: [-3.5, 4.5, 7], target: [-3, 0.9, 0] },
      highlight: ['price-gate', 'bad-price'],
      keyTerm: '@property and setter',
      description:
        "A teal gate, the price setter, appears on the latte's shell. The pink -50 bounces off it and rolls away onto the floor: a ValueError, and the price stays as it was.",
    },
    'guard-the-quantity': {
      camera: { position: [2.5, 4.5, 7.5], target: [2, 0.9, 0] },
      highlight: ['add-door', 'bad-quantity'],
      keyTerm: 'Guard the door',
      description:
        "A teal gate, Order.add, appears on the order's shell. The pink 0 bounces off it and rolls away: order at least 1. The order is left exactly as it was.",
    },
    'private-names': {
      camera: { position: [-5, 4.5, -5.5], target: [-3, 0.9, 0] },
      highlight: ['back-door', 'underscore'],
      keyTerm: 'Python trusts the caller',
      description:
        "Round the back of the latte, a slate underscore marks the private _price. It's a sign, not a lock: a pink value slips in past it on purpose, skipping the setter. Python protects against mistakes, not determined misuse.",
    },
    'change-the-inside': {
      camera: { position: [3, 5.5, 8.5], target: [2, 0.8, 0.8] },
      highlight: ['inside', 'receipt'],
      keyTerm: 'Change the inside',
      description:
        "Inside the order's shell, the two latte cubes merge into one stack: a private dictionary instead of a list. Outside, an orange receipt keeps asking for lines through a teal message, and never notices the change.",
    },
  },
  hotspots: [],
});
