import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Clean Code · Spotting Code Smells — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. The café's receipts module stands in a row of shapes, each a smell, glowing in turn: a tall tower
 * (a long function) splits into four short blocks; three loose yellow cubes (magic numbers) slot into one labelled
 * shelf; a staircase (deep nesting) flattens into a low step; a block with a pink switch (a flag argument) splits into
 * two blocks and the switch drops away; six copied slats (duplication) fold into one. Grey ghost blocks (dead code)
 * fade at the back, a violet doorway leads off to SOLID, and a teal light shows the tests stay green.
 */
export default defineSceneMeta({
  title:
    "The café's receipts module as a row of shapes, each a code smell that glows and is fixed with one small change while a teal light shows the tests stay green",
  fallback: {
    image: '/scenes/clean-code-spotting-code-smells.svg',
    alt: 'Two panels. First, "Smelly": a tall tower labelled main(), 35 lines; three loose yellow cubes labelled 10, 25 and 6; a staircase of four blocks labelled nesting; an orange block with a pink switch labelled kitchen=True; and six identical thin slats labelled ljust x6. Each has a pink glow. Second, "Fixed": the tower is four short blocks; the cubes sit in one shelf labelled named constants; the staircase is one low step labelled guard clause; the flagged block is two blocks, make_receipt and kitchen_ticket; the slats are one slat labelled _line. At the back, a violet doorway labelled SOLID, for structural smells, and a teal light reading "22 passed".',
  },
  initial: {
    camera: { position: [0, 6.5, 11], target: [0, 0.8, 0] },
    description:
      "The café's receipts module, shown as a row of shapes. It works and its tests pass, but some shapes are odd: a tower, loose cubes, a staircase, a switch and a stack of copies.",
  },
  steps: {
    'what-a-smell-is': {
      camera: { position: [0, 6, 10], target: [0, 0.8, 0] },
      highlight: ['tower', 'cubes', 'stairs', 'switch', 'slats'],
      keyTerm: 'Code smell',
      description:
        'Five shapes glow: each is a smell, a hint that the code will be hard to read or change. Nothing is broken, and the teal test light is on, but each one tells you where to look.',
    },
    'long-functions': {
      camera: { position: [-4, 4.5, 7], target: [-4, 1.2, 0] },
      highlight: ['tower'],
      keyTerm: 'Long function',
      description:
        'The tall tower, main() at 35 lines, splits into four short blocks side by side, one for each job: describe the command line, read the order, set up the card, stamp it.',
    },
    'magic-numbers': {
      camera: { position: [-1.8, 4.5, 7], target: [-1.8, 0.8, 0] },
      highlight: ['cubes'],
      keyTerm: 'Magic numbers',
      description:
        'Three loose yellow cubes, the numbers 10, 25 and 6, slide into one violet shelf with a name. Now each number says what it means, and is written in one place.',
    },
    'deep-nesting': {
      camera: { position: [0.4, 4.5, 7], target: [0.4, 0.8, 0] },
      highlight: ['stairs'],
      keyTerm: 'Deep nesting',
      description:
        'A staircase of nested ifs stepping right flattens into one low step. Guard clauses deal with the early exits first, and the normal case runs flat.',
    },
    'flag-arguments': {
      camera: { position: [2.6, 4.5, 7], target: [2.6, 0.8, 0] },
      highlight: ['switch'],
      keyTerm: 'Flag argument',
      description:
        'An orange block with a pink switch on top, the kitchen=True flag, splits into two blocks, a receipt and a kitchen ticket. The switch drops to the floor: the caller just picks one.',
    },
    duplication: {
      camera: { position: [4.8, 4.5, 7], target: [4.8, 0.8, 0] },
      highlight: ['slats'],
      keyTerm: 'Duplication',
      description:
        'Six identical thin slats, the same layout recipe copied six times, fold into a single slat: one helper, used everywhere.',
    },
    'dead-code-and-primitives': {
      camera: { position: [0, 5.5, 9.5], target: [0, 0.8, -2] },
      highlight: ['ghosts', 'doorway'],
      keyTerm: 'Structural smells',
      description:
        'At the back, grey see-through ghosts, dead code nobody calls, wait for Lesson 9. Beside them, a violet doorway leads to SOLID, where smells in how classes fit together are fixed.',
    },
    'compare-with-lesson-8-done': {
      camera: { position: [0, 6.5, 11], target: [0, 0.8, 0] },
      highlight: ['tests'],
      keyTerm: 'Small, safe changes',
      description:
        'Every shape is now small and plain, and the teal light has stayed on the whole time: 22 tests pass, and the receipt has not changed.',
    },
  },
  hotspots: [],
});
