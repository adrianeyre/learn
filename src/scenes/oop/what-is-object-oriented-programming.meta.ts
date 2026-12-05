import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Object-Oriented Programming · What Is Object-Oriented Programming? — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. The café till's data (three yellow dictionary slabs: latte, scone
 * and gift card) and its behaviour (three orange function blocks) drift apart on the floor. Then they snap together
 * in pairs, each inside a violet glass shell: an object holding its own data and behaviour. A slate till base
 * appears, pink warning cubes rise over the loose dictionaries where change is risky, four coloured pillars rise
 * behind the objects (encapsulation, inheritance, polymorphism and abstraction), and a slate lock and a teal plate
 * stand for Java's and C#'s `private` and `interface`, beside a small yellow underscore for Python's convention.
 */
export default defineSceneMeta({
  title:
    "The café till's dictionaries and functions drifting apart, then snapping together into objects that each carry their own data and behaviour, held up by the four pillars of object-oriented programming",
  fallback: {
    image: '/scenes/oop-what-is-object-oriented-programming.svg',
    alt: 'Two panels. First, "Procedural, lesson-1-start": three yellow dictionary cards (latte 320, scone 250, gift-card 1000) are scattered on the left, and three orange function boxes (line_total, vat_included, receipt) on the right, joined to the cards by long tangled lines. Pink warning marks sit on the cards: "prise?", "quantity -2" and "shared with the menu". Second, "Object-oriented": three violet object boxes, each holding a yellow data card and an orange behaviour box together, labelled MenuItem latte, MenuItem scone and Order. Behind them stand four pillars labelled encapsulation, inheritance, polymorphism and abstraction, holding up a roof labelled "the rest of the Course".',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 0.6, 0] },
    description:
      "The café till's pieces lie on the floor: three yellow dictionary slabs (a latte, a scone and a gift card) at the front, and three orange function blocks at the back, nowhere near the data they work on.",
  },
  steps: {
    'a-till-made-of-dictionaries': {
      camera: { position: [0, 6.5, 10], target: [0, 0.4, 0] },
      highlight: ['dictionaries', 'functions'],
      keyTerm: 'Procedural code',
      description:
        'Procedural code: the yellow dictionaries hold the data and the orange functions hold the behaviour, scattered apart. Each function has to know the shape of every dictionary it reaches into.',
    },
    'objects-bundle-data-and-behaviour': {
      camera: { position: [0, 4.5, 8.5], target: [0, 0.9, 0] },
      highlight: ['objects'],
      keyTerm: 'Object',
      description:
        'The pieces snap together in pairs. Each violet shell is an object: its own data (yellow) and the behaviour that belongs to it (orange), carried together.',
    },
    'build-the-till': {
      camera: { position: [0, 7, 11], target: [0, 0.3, 0] },
      highlight: ['till'],
      keyTerm: 'Practice Repository',
      description:
        'Back to the till as it really is at lesson-1-start. A slate base appears under the loose pieces: the Practice Repository, which works and passes all 15 of its tests.',
    },
    'where-change-is-risky': {
      camera: { position: [0, 4.5, 8], target: [0, 0.5, 1.5] },
      highlight: ['risks'],
      keyTerm: 'Risky to change',
      description:
        'Pink warning cubes rise over each dictionary: a misspelt key that hides until it runs, a quantity of -2 that nobody stops, and a price change that leaks back into the menu.',
    },
    'the-four-pillars': {
      camera: { position: [0, 6, 12], target: [0, 1.5, -1] },
      highlight: ['pillars'],
      keyTerm: 'Four pillars',
      description:
        'The pieces snap back into objects, and four pillars rise behind them: encapsulation in teal, inheritance in violet, polymorphism in orange and abstraction in pink. Each pillar is a Lesson in this Course.',
    },
    'python-java-and-csharp': {
      camera: { position: [-1, 4.5, 8.5], target: [-1, 1, 0] },
      highlight: ['lock', 'interface', 'underscore'],
      keyTerm: 'private and interface',
      description:
        "A slate lock on the first object and a teal plate in front of the second stand for Java's and C#'s private and interface keywords. The third object has only a small yellow underscore: Python's polite convention, which it trusts you to follow.",
    },
  },
  hotspots: [],
});
