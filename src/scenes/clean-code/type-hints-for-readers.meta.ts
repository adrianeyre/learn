import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Clean Code · Type Hints for Readers — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. Three café functions stand in a row as orange blocks, each with an input socket on its left
 * and an output socket on its right: find_card, add_stamps and discount_for. Coloured caps (type hints) appear on
 * the sockets: yellow for str, violet for LoyaltyCard, teal for int, with find_card's output half violet and half
 * grey for LoyaltyCard | None. An order crate of small cubes feeds add_stamps. A slate mypy arch rises over the row,
 * a pipe from find_card to add_stamps turns pink where None could flow into a socket that only takes a card, a
 * teal guard block fixes it, and a float ball rolls through discount_for while Python takes no notice of the hint.
 */
export default defineSceneMeta({
  title:
    'Three café functions gaining type hints on their inputs and outputs, with mypy catching a value that might be None flowing into a function that needs a card, before the code runs',
  fallback: {
    image: '/scenes/clean-code-type-hints-for-readers.svg',
    alt: 'Two panels. First, "lesson-6-hints": three orange function blocks named find_card, add_stamps and discount_for. Their sockets carry coloured type hints: str in yellow, LoyaltyCard in violet, int in teal, and find_card returns "LoyaltyCard | None", half violet and half grey. A pipe runs from find_card\'s output to add_stamps\'s input, which only takes LoyaltyCard; under a grey arch labelled mypy, the pipe is pink and marked "arg-type error, line 35", while a teal light beside it reads "15 passed". Second, "lesson-6-done": a teal guard block reading "if card is None" sits on the pipe, which is now violet, and the mypy arch reads "Success". Beside discount_for, a pink ball marked 890.0 rolls straight through the int socket and out comes 89.0, captioned "Python doesn\'t check hints when it runs".',
  },
  initial: {
    camera: { position: [0, 5.5, 10.5], target: [0, 0.8, 0] },
    description:
      "Three of the café's functions stand in a row as orange blocks: find_card, add_stamps and discount_for. Each has a socket on its left for what goes in and one on its right for what comes out. None of the sockets says what fits.",
  },
  steps: {
    'hints-are-documentation': {
      camera: { position: [-3, 4.5, 7.5], target: [-3, 0.8, 0] },
      highlight: ['find-card'],
      keyTerm: 'Hints are documentation',
      description:
        "find_card's sockets get coloured caps: yellow on the way in, for a str card number, and on the way out a cap that is half violet and half grey, for a LoyaltyCard or None. A reader can see what fits without opening the block.",
    },
    'hint-parameters-and-returns': {
      camera: { position: [0, 5, 9.5], target: [0, 0.8, 0] },
      highlight: ['caps'],
      keyTerm: 'Parameters and return values',
      description:
        'Every socket gets its cap. add_stamps takes a violet LoyaltyCard; discount_for takes a teal int and gives back a teal int. The row now reads like a list of signatures.',
    },
    'optional-and-none': {
      camera: { position: [-1.5, 4.5, 8], target: [-1.2, 0.8, 0] },
      highlight: ['find-card-out', 'add-stamps-in'],
      keyTerm: 'X | None',
      description:
        "Look closely at two sockets side by side. find_card's output is half grey: it might give back None. add_stamps's input is violet all over: it only takes a real card.",
    },
    'collections-and-richer-types': {
      camera: { position: [1, 4.5, 8], target: [1, 0.6, 1] },
      highlight: ['order'],
      keyTerm: 'dict[str, int]',
      description:
        "An order crate rolls up to add_stamps's second socket: a box of yellow and teal pairs, an item name and how many, matching its dict[str, int] hint.",
    },
    'meet-mypy': {
      camera: { position: [0, 6, 11], target: [0, 1.2, 0] },
      highlight: ['mypy'],
      keyTerm: 'mypy',
      description:
        'A grey arch, mypy, rises over the whole row. It reads every cap and every connection without running anything.',
    },
    'mypy-finds-a-real-bug': {
      camera: { position: [-1.2, 4.5, 7.5], target: [-1.2, 0.8, 0] },
      highlight: ['pipe', 'alarm'],
      keyTerm: 'arg-type error',
      description:
        "A pipe joins find_card's output to add_stamps's input, and turns pink under the arch: None could flow into a socket that only takes a card. The tests' teal light stays on, because none of them tried an unknown card.",
    },
    'fix-it-and-hints-at-run-time': {
      camera: { position: [1, 5, 10], target: [1, 0.8, 0] },
      highlight: ['guard', 'float-ball'],
      keyTerm: 'Not enforced at run time',
      description:
        "A teal guard block, if card is None, sits on the pipe, and the pipe turns violet: mypy is satisfied. Then a pink ball, the float 890.0, rolls straight through discount_for's int socket. Python runs it anyway; only mypy reads the hints.",
    },
  },
  hotspots: [],
});
