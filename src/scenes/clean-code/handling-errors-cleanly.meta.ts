import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Clean Code · Handling Errors Cleanly — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. An order rides a belt towards the till: a latte, a scone and a pink mocha that isn't on the menu.
 * First a big grey bin under the belt (a bare except) swallows the mocha without a sound. Then the bin shrinks to fit
 * only what it expects, and goes; a gate at the start of the belt stops the mocha early and raises a pink flag (the
 * error), which carries a named badge to the till's screen. Last, two lookups side by side: a card drawer that comes
 * back empty (None) and the menu that raises its flag, and a teal light shows the tests pass.
 */
export default defineSceneMeta({
  title:
    'An order on a belt to the till, where a bin that silently swallows an unknown mocha is replaced by a gate that stops it early and raises a clear, named error',
  fallback: {
    image: '/scenes/clean-code-handling-errors-cleanly.svg',
    alt: 'Two panels. First, "Hidden": a belt carries a yellow latte and an orange scone to a violet till, while a pink mocha drops into a large grey bin under the belt labelled except. The receipt reads Latte x1, £3.20. Second, "Clear": the bin is gone, and a gate at the start of the belt stops the mocha. A pink flag rises from the gate reading UnknownItemError: mocha isn\'t on the menu, and an arrow carries it to the till\'s screen. To one side, a card drawer returns an empty tray labelled None, beside a teal light reading "18 passed".',
  },
  initial: {
    camera: { position: [0, 6.5, 10.5], target: [0, 0.6, 0] },
    description:
      "An order rides a belt towards the café's till: a yellow latte, an orange scone and a pink mocha, which isn't on the menu.",
  },
  steps: {
    'errors-are-messages': {
      camera: { position: [-1, 5, 8.5], target: [-1, 1, 0] },
      highlight: ['mocha', 'flag'],
      keyTerm: 'Exceptions',
      description:
        "A pink flag rises above the mocha: an exception, Python's message that something can't be done. It can go up to the caller, be handled, or be translated into a clearer one.",
    },
    'errors-that-vanish': {
      camera: { position: [0, 4.5, 8], target: [0, 0, 0] },
      highlight: ['bin', 'mocha'],
      keyTerm: 'Bare except',
      description:
        'A big grey bin opens under the belt, a bare except. The flag drops, and the mocha falls in without a sound. The till prints a receipt for the latte alone.',
    },
    'catch-what-you-expect': {
      camera: { position: [0, 4.5, 8], target: [0, 0, 0] },
      highlight: ['bin'],
      keyTerm: 'Specific exceptions',
      description:
        'The bin shrinks to a narrow slot that fits only the one exception it expects. Everything else, like a typo, no longer fits and stays in plain sight.',
    },
    'dont-swallow-errors': {
      camera: { position: [0, 5, 8.5], target: [0, 0.6, 0] },
      highlight: ['mocha'],
      keyTerm: "Don't swallow errors",
      description:
        'The bin is gone. Nothing under the belt can make a mistake disappear: each one is handled for real, translated, or allowed to go up.',
    },
    'fail-early': {
      camera: { position: [-3, 4.5, 7.5], target: [-3, 1, 0] },
      highlight: ['gate', 'flag'],
      keyTerm: 'Fail early',
      description:
        "A gate at the start of the belt checks each item. It stops the mocha straight away and raises the pink flag, with a message: 'mocha' isn't on the menu.",
    },
    'custom-exceptions': {
      camera: { position: [0.5, 5.5, 9], target: [0.5, 1, 0] },
      highlight: ['badge', 'screen'],
      keyTerm: 'Custom exceptions',
      description:
        "The flag gets a violet badge, its name, UnknownItemError, a kind of CafeError. It travels to the till's screen, which lights up with the message for the person waiting.",
    },
    'none-or-raise': {
      camera: { position: [2.5, 5.5, 8.5], target: [2.5, 0.6, 1.5] },
      highlight: ['drawer', 'gate'],
      keyTerm: 'None or raise',
      description:
        'Beside the belt, a card drawer slides open and comes back with an empty tray, None: not finding a card is normal. The menu gate still raises its flag: an unknown item is a mistake.',
    },
    'test-the-errors': {
      camera: { position: [0, 6.5, 10.5], target: [0, 0.6, 0.6] },
      highlight: ['tests'],
      keyTerm: 'Test the unhappy path',
      description:
        'A teal light comes on beside the till: the tests now check each mistake raises the right error, and the receipt for a real order is unchanged.',
    },
  },
  hotspots: [],
});
