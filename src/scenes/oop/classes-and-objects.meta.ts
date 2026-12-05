import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Object-Oriented Programming · Classes & Objects — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture. A violet cookie-cutter (the class) hangs over the floor and stamps out three cups
 * (objects), each with its own size (height) and milk (the colour of its lid). Three slots on the cutter light up
 * for __init__'s name, kind and price. Loose yellow dictionary slabs lie in front, then turn into violet MenuItem
 * tokens. A twin cup appears beside the second, alike but separate. A slate plate on the cutter stands for a class
 * attribute shared by every cup, and a pink tray with rods down to every cup shows one list shared by all of them.
 */
export default defineSceneMeta({
  title:
    'A class as a cookie-cutter stamping out three cup objects, each with its own size and milk, with a shared list on the class that every cup quietly shares',
  fallback: {
    image: '/scenes/oop-classes-and-objects.svg',
    alt: 'Two panels. First, "One class, three objects": a violet cookie-cutter labelled "class Cup" with three slots, "__init__(self, size, milk)", and arrows down to three cups below it: a small cup with an oat lid, a regular cup with a whole-milk lid and a large cup with a soya lid, each labelled with its own size and milk. Second, "The shared-list trap": the class box holds one pink list labelled "extras = [\'syrup\']", with two arrows from two cups, first and second, both pointing at it, and the caption "syrup added to first, shows on second". Beside it, "BetterCup": two cups, each with an arrow to its own list, one holding syrup and one empty, captioned "self.extras = [] in __init__".',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 1.2, 0] },
    description:
      'An empty counter, and above it a violet cookie-cutter. It is not a cup itself, but it decides the shape of every cup made with it.',
  },
  steps: {
    'blueprint-and-instances': {
      camera: { position: [0, 5.5, 10.5], target: [0, 1.4, 0] },
      highlight: ['cutter', 'cups'],
      keyTerm: 'Class and instance',
      description:
        'The cutter, the class, stamps out three cups, the objects. Each is its own instance with its own size and milk: small with oat, regular with whole milk, and large with soya.',
    },
    'class-init-and-self': {
      camera: { position: [0, 4.5, 7.5], target: [0, 2.8, 0] },
      highlight: ['slots'],
      keyTerm: '__init__ and self',
      description:
        "Three slots on the cutter light up: name, kind and price. They are __init__'s parameters, and every new object gets its own copy of each, stored on self.",
    },
    'a-menu-item-today': {
      camera: { position: [0, 4.5, 9], target: [0, 0.4, 2] },
      highlight: ['dictionaries'],
      keyTerm: 'Dictionaries',
      description:
        'Back at the till, the menu items lie in front as loose yellow dictionary slabs. Nothing says what keys they must have, and nothing checks a misspelt one.',
    },
    'turn-dictionaries-into-menuitems': {
      camera: { position: [0, 5, 9.5], target: [0, 0.8, 1.5] },
      highlight: ['menu-items'],
      keyTerm: 'MenuItem',
      description:
        'The slabs become violet MenuItem objects, made from the same cutter. The shape is now written down once, in the class, and the till reads item.price instead of item["price"].',
    },
    'every-object-is-its-own': {
      camera: { position: [0.8, 4, 7.5], target: [0.8, 0.8, 0] },
      highlight: ['twin', 'cups'],
      keyTerm: 'Identity',
      description:
        'A twin of the regular cup appears beside it, with the same size and the same milk. They look alike, but they are two separate objects: "is" says False.',
    },
    'instance-and-class-attributes': {
      camera: { position: [0, 5, 9], target: [0, 2.4, 0] },
      highlight: ['class-attribute'],
      keyTerm: 'Class attribute',
      description:
        "A slate plate appears on the cutter: a class attribute, one value stored on the class and shared by every cup. Each cup's own size and milk are instance attributes.",
    },
    'the-shared-list-trap': {
      camera: { position: [0, 5.5, 10], target: [0, 1.8, 0] },
      highlight: ['shared-list'],
      keyTerm: 'Shared mutable attribute',
      description:
        'A pink tray on the cutter is one list, with rods down to every cup. Syrup dropped in for the first cup lands in the only tray there is, so every cup has syrup. The fix gives each cup its own tray in __init__.',
    },
  },
  hotspots: [],
});
