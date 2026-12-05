import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Clean Code · Keep It Simple: YAGNI, DRY & KISS — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture. Three modules stand in a row: the menu, the loyalty module and the receipts. The
 * loyalty module is cluttered with speculative pieces (a tier tower, a rail of hooks, a history stack and a tower of
 * reward rule classes), and the receipts carry two unused options. The pieces drop away (YAGNI), three copies of the
 * drinks list become one on the menu (DRY), the reward rule tower shrinks to one small block (KISS), and a pink
 * bridge tying the discount to the VAT appears and is taken down again (the wrong abstraction).
 */
export default defineSceneMeta({
  title:
    "The café's over-engineered loyalty module shrinking to the simple version: unused pieces drop away, three lists of drinks become one, and a wrong abstraction is taken down",
  fallback: {
    image: '/scenes/clean-code-keep-it-simple.svg',
    alt: 'Two panels. First, "Over-built": three modules in a row, menu, loyalty and receipts. The loyalty module is crowded with pieces nobody uses: a tier tower, a rail of hooks, a history stack, and a tower of RewardRule and DrinkRule classes. The receipts carry two unused options, save_to and lang. A teal list of drinks sits on the loyalty module and on the receipts, as well as the price list on the menu. Second, "Simple": the same three modules. Loyalty holds only the card and one small add_stamps block; the receipts hold only the receipt. One teal list of drinks sits on the menu, with arrows from loyalty and receipts pointing to it. The discount and VAT stand apart, with a crossed-out pink bridge between them, labelled "no wrong abstraction". A teal light reads "22 passed".',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.8, 0] },
    description:
      "Three of the café's modules stand in a row: the menu, the loyalty module and the receipts. The loyalty module in the middle is crowded with pieces.",
  },
  steps: {
    'three-rules': {
      camera: { position: [0, 7, 11], target: [0, 0.8, 0] },
      highlight: ['modules'],
      keyTerm: 'YAGNI, DRY, KISS',
      description:
        'The three modules light up. The café works, but it has grown: pieces for one day, a fact written down three times, and a complicated way of counting stamps.',
    },
    yagni: {
      camera: { position: [0.5, 5.5, 8], target: [0.5, 0.9, 0] },
      highlight: ['speculative'],
      keyTerm: 'YAGNI',
      description:
        "The speculative pieces glow: a tier tower for gold cards that don't exist, a rail of hooks with nothing on it, a history nobody reads, and two receipt options nobody passes.",
    },
    'delete-with-confidence': {
      camera: { position: [0.5, 6, 9], target: [0.5, 0.6, 0] },
      highlight: ['tests'],
      keyTerm: 'Delete it',
      description:
        'The speculative pieces drop through the floor. A teal light comes on beside the modules: the tests still pass, and Git remembers everything that went.',
    },
    dry: {
      camera: { position: [0, 6.5, 10], target: [0, 0.9, 0] },
      highlight: ['drinks'],
      keyTerm: 'DRY',
      description:
        'Three teal lists glow: the drinks on the menu, and the same drinks copied onto the loyalty module and the receipts. Copies like these drift apart.',
    },
    kiss: {
      camera: { position: [-1.5, 6, 9], target: [-1.5, 0.8, 0] },
      highlight: ['drinks', 'add-stamps'],
      keyTerm: 'KISS',
      description:
        'The two copies fly to the menu and join its list, so the drinks live in one place. The tall tower of reward rule classes shrinks into one small add_stamps block.',
    },
    'wrong-abstraction': {
      camera: { position: [3.5, 5, 7.5], target: [3.5, 0.8, 0] },
      highlight: ['bridge'],
      keyTerm: 'The wrong abstraction',
      description:
        'On the receipts, a pink bridge appears, tying the discount block to the VAT block. They look alike, but they change for different reasons, so the bridge strains between them.',
    },
    'rule-of-three': {
      camera: { position: [3.5, 5.5, 8], target: [3.5, 0.8, 0] },
      highlight: ['discount-vat'],
      keyTerm: 'Rule of three',
      description:
        'The pink bridge is lifted away, and the discount and the VAT stand apart again. Only things that are truly the same, seen three times, get one home.',
    },
    'keep-them-in-balance': {
      camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
      highlight: ['modules', 'tests'],
      keyTerm: 'In balance',
      description:
        'The whole café, simple again: one list of drinks on the menu, a loyalty module with just the card and add_stamps, a plain receipt, and the teal light still on.',
    },
  },
  hotspots: [],
});
