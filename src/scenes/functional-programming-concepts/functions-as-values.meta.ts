import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Functional Programming Concepts · Functions as Values — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture. A violet cube (a function) gets two yellow name tags; violet cubes sit on a list
 * tray and on a dictionary shelf with orange key tags; one drops into a teal sorted machine as its key, followed by a
 * pink lambda with no tag; an orange if/elif staircase sinks while line_price lifts a cube off the shelf, and teal
 * test lights switch on beside every slot.
 */
export default defineSceneMeta({
  title:
    'Functions picked up and passed around like ingredients: named, put in a list and a dictionary, and handed to other functions',
  fallback: {
    image: '/scenes/functional-programming-concepts-functions-as-values.svg',
    alt: 'Two panels. First, "Functions are values": a violet square labelled "money" with two yellow name tags, "money" and "show". Below it, a grey tray labelled "a list" holding two violet squares, "str.strip" and "str.lower", and a teal box labelled "sorted" with a violet square labelled "key=str.lower" dropping into its top, beside a small pink square labelled "lambda". Second, "A dictionary of functions": an orange staircase of four steps labelled "if / elif / elif / elif", crossed out. Beside it, a grey shelf labelled "DISCOUNTS" with four violet squares, each under an orange key tag: "" → no_discount, STAFF → staff_discount, STUDENT → student_discount, TWOFORONE → two_for_one. An arrow from a violet bar labelled "line_price" lifts staff_discount off the shelf, with "look it up, then call it" underneath.',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
    description: 'An empty floor, ready for some functions.',
  },
  steps: {
    'functions-are-values': {
      camera: { position: [0, 4.5, 7], target: [0, 0.6, 1.5] },
      highlight: ['function', 'names'],
      keyTerm: 'Function as a value',
      description:
        'A violet cube appears: the money function. A yellow name tag hangs on one side, and a second tag, show, hangs on the other. Two names, one function.',
    },
    'functions-in-lists-and-dicts': {
      camera: { position: [1.5, 6, 9], target: [1.5, 0.4, -1.2] },
      highlight: ['list', 'dict', 'keys'],
      keyTerm: 'Dispatch table',
      description:
        'Behind it, two violet cubes sit on a grey tray, a list of functions. Beside them, a grey shelf holds four more, each under an orange key tag: a dictionary of functions.',
    },
    'passing-functions': {
      camera: { position: [-2, 5.5, 8], target: [-2.5, 0.8, 0] },
      highlight: ['sorted', 'key'],
      keyTerm: 'Key function',
      description:
        'A teal machine appears, sorted. A small violet cube drops into a slot on its top: a key function, handed over to be called on every item.',
    },
    lambda: {
      camera: { position: [-2.5, 4.5, 6], target: [-3, 1.2, 0] },
      highlight: ['lambda'],
      keyTerm: 'lambda',
      description:
        'A smaller pink cube with no name tag drops in beside it: a lambda, a tiny function made right where it is passed.',
    },
    'if-elif-to-dict': {
      camera: { position: [3, 6, 8], target: [3, 1, -0.5] },
      highlight: ['lookup', 'chain'],
      keyTerm: 'From if/elif to a dictionary',
      description:
        'An orange staircase, the if/elif chain, sinks into the floor. A violet bar, line_price, reaches down to the shelf and lifts out the one function it needs for the discount code.',
    },
    'dispatch-tables-and-tests': {
      camera: { position: [3.5, 5, 5], target: [3.5, 0.4, -1.8] },
      highlight: ['tests'],
      keyTerm: 'Testable rules',
      description:
        'A teal test light switches on behind every slot on the shelf: each discount rule is tested on its own.',
    },
    'functions-as-values-in-practice': {
      camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
      highlight: ['function', 'dict', 'sorted'],
      keyTerm: 'Functions as values in practice',
      description:
        'The whole floor: named functions, a list and a dictionary of them, and a machine that takes a function as its key.',
    },
  },
  hotspots: [],
});
