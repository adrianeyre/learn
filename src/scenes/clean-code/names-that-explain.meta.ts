import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Clean Code · Names That Explain — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. Five things from the café's code (the order, the price list, a loyalty card, a function and the
 * subtotal) each wear a name tag. The tags start short and grey (cryptic names), grow long and take a colour for
 * their kind (PEP 8), shed the little type blocks stuck to them, and a pink misleading tag moves to the thing it
 * really describes. Last, a function and its three callers change their tags together while the tests stay green.
 */
export default defineSceneMeta({
  title:
    "Five things from the café's code with name tags that grow from cryptic stubs into names that explain, with a misleading tag moved and a rename made everywhere at once",
  fallback: {
    image: '/scenes/clean-code-names-that-explain.svg',
    alt: 'Two panels. First, "Cryptic": five boxes, each with a short grey tag: o on the order, p on the price list, crd on the loyalty card, useFD on a function and total on the subtotal, which is shown in pink because it is untrue. Two tags have small type labels stuck to them, dict_ and lst. Second, "Explains": the same five boxes with long tags: order, PRICES in yellow for a constant, LoyaltyCard in violet for a class, redeem_free_drink in orange for a function, and subtotal. The pink total tag has moved to a new box, the real total. Below, the function and its three callers all carry the new name, beside a teal light reading "13 passed".',
  },
  initial: {
    camera: { position: [0, 6.5, 10.5], target: [0, 0.6, 0] },
    description:
      "Five things from the café's code stand in a row: the order, the price list, a loyalty card, a function and the subtotal. Each wears a short grey name tag.",
  },
  steps: {
    'names-carry-meaning': {
      camera: { position: [0, 5.5, 8.5], target: [0, 0.9, 0] },
      highlight: ['tags'],
      keyTerm: 'Names carry the meaning',
      description:
        'The tags light up. They are short stubs, o, p, crd, useFD and total, that tell a reader almost nothing about what is underneath.',
    },
    'reveal-intent': {
      camera: { position: [-1.5, 5, 8], target: [-1.5, 0.9, 0] },
      highlight: ['tag-0', 'tag-1'],
      keyTerm: 'Reveal intent',
      description:
        'The first two tags grow into whole words: order says what the box holds, and PRICES says what is in the list.',
    },
    'pep-8-conventions': {
      camera: { position: [0, 5.5, 8.5], target: [0, 0.9, 0] },
      highlight: ['tag-1', 'tag-2', 'tag-3'],
      keyTerm: 'PEP 8',
      description:
        'Tags take a colour for their kind, the way PEP 8 gives each kind of name its own shape: yellow UPPER_CASE for the constant, violet CapWords for the class, orange snake_case for the function.',
    },
    'avoid-abbreviations': {
      camera: { position: [1.5, 5, 8], target: [1.5, 0.9, 0] },
      highlight: ['tag-2', 'tag-3'],
      keyTerm: 'No abbreviations',
      description:
        'The abbreviations are spelt out: crd becomes LoyaltyCard and useFD becomes redeem_free_drink. The tags are longer, and nothing needs guessing.',
    },
    'misleading-names': {
      camera: { position: [3.5, 5, 8], target: [3.5, 0.9, 0] },
      highlight: ['misleading', 'tag-4'],
      keyTerm: 'Misleading names',
      description:
        'The pink total tag lifts off the subtotal, which it never described, and settles on a new box beside it: the real total. The subtotal gets a tag that tells the truth.',
    },
    'dont-encode-types': {
      camera: { position: [-2, 5, 8], target: [-2, 0.9, 0] },
      highlight: ['type-blocks'],
      keyTerm: 'No types in names',
      description:
        'Two small grey blocks stuck to the front of tags, dict_ and lst, drop to the floor. The names say what things are for; type hints will say how they are stored.',
    },
    'rename-safely': {
      camera: { position: [1.5, 6, 9], target: [1.5, 0.4, 1.2] },
      highlight: ['callers', 'tests'],
      keyTerm: 'Rename safely',
      description:
        'Three caller blocks in front of the function carry exactly the same tag as it does: every use was renamed with it. A teal light comes on: the tests still pass.',
    },
    'compare-your-renames': {
      camera: { position: [0, 6.5, 10.5], target: [0, 0.6, 0.6] },
      highlight: ['tags'],
      keyTerm: 'lesson-2-done',
      description:
        'The whole row, finished: every tag a long, honest name in the right colour, the real total beside the subtotal, and the teal light still on.',
    },
  },
  hotspots: [],
});
