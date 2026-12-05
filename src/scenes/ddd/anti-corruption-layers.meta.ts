import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Domain-Driven Design · Anti-Corruption Layers — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A translator booth between the café and its legacy supplier, turning odd forms into café words',
  fallback: {
    image: '/scenes/ddd-anti-corruption-layers.svg',
    alt: 'Three panels. First, Two models: the purple café stands beside SupplyCo, a grey warehouse with orange forms stacked by its door, captioned TL_SUBMIT(ACCT, …): its own words. Second, Corruption: with nothing in between, orange SupplyCo forms labelled qty_cs, PO_NO and RC A lie all over the café, captioned their words in our model. Third, Translator: a yellow booth stands between the café and SupplyCo; a teal café form goes in on the café side and an orange form comes out on the SupplyCo side, captioned Purchase Order to TL_SUBMIT and back: the Anti-Corruption Layer.',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 0.8, 0] },
    description:
      'A purple building, the Learn Café, stands on the left. On the right is SupplyCo, a grey warehouse with an orange sign. The open floor between them is empty.',
  },
  steps: {
    'a-supplier-with-its-own-words': {
      camera: { position: [4, 4, 7], target: [3, 0.8, 0] },
      highlight: ['supplyco', 'odd-forms'],
      keyTerm: 'Legacy system',
      description:
        "SupplyCo's grey warehouse has a stack of orange forms by its door: its own product codes, cases and one-letter replies. The café can't change them.",
    },
    'what-corruption-looks-like': {
      camera: { position: [-3, 4.5, 7], target: [-2.5, 0.8, 0] },
      highlight: ['odd-forms', 'cafe'],
      keyTerm: 'Corruption',
      description:
        "With nothing in between, SupplyCo's orange forms have drifted across the floor and into the café. They lie on its roof and by its door: SupplyCo's words inside the café's model.",
    },
    'the-translator-booth': {
      camera: { position: [0, 4, 8], target: [0, 0.9, 0] },
      highlight: ['booth'],
      keyTerm: 'Anti-Corruption Layer',
      description:
        'A yellow translator booth rises between the café and SupplyCo. The orange forms are swept back to the SupplyCo side, and the café is clean again.',
    },
    'inside-the-acl': {
      camera: { position: [1, 3.5, 6.5], target: [0, 0.9, 0] },
      highlight: ['booth', 'cafe-form', 'odd-forms'],
      keyTerm: 'Translate both ways',
      description:
        'A teal café form, a Purchase Order, goes into the booth on the café side. An orange SupplyCo form comes out of the other side. Replies travel back the same way, turned into café words.',
    },
    'testing-the-translation': {
      camera: { position: [2, 4.5, 8], target: [1.5, 0.8, 0] },
      highlight: ['stand-in', 'booth'],
      keyTerm: 'Stand-in for tests',
      description:
        'For tests, the SupplyCo warehouse slides away and a small pink stand-in takes its place beside the booth. The café and the booth carry on exactly as before.',
    },
  },
  hotspots: [
    {
      id: 'booth',
      label: 'Anti-Corruption Layer',
      explanation:
        "cafe/adapters/supplyco.py: turns Purchase Orders into SupplyCo's codes and cases, and replies into Confirmations.",
      position: [0, 1.6, 0],
    },
    {
      id: 'supplyco',
      label: 'SupplyCo',
      explanation: 'The legacy supplier, reached through its TradeLink client, which the café cannot change.',
      position: [3.6, 2, 0],
    },
  ],
});
