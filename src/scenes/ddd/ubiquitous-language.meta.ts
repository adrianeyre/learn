import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Domain-Driven Design · Ubiquitous Language — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: "A barista's and a developer's speech bubbles merging into one shared word list",
  fallback: {
    image: '/scenes/ddd-ubiquitous-language.svg',
    alt: "Three panels. First: a barista in teal and a developer in purple face each other, each with a speech bubble full of different words, teal for the café's words and pink for the code's, with a grey question mark between them. Second: the two bubbles have merged into one above the middle, holding only the teal café words, while the pink words have fallen into a pile on the floor marked Don't say. Third: the shared words are written on a yellow glossary board, the same teal words appear on the developer's code screen, and one new word drops into both.",
  },
  initial: {
    camera: { position: [0, 3.6, 9], target: [0, 1.8, 0] },
    description:
      "A barista in teal and a developer in purple stand facing each other. Above each floats a speech bubble of word tiles: teal for the café's words, pink for the code's. Behind the developer is a dark code screen showing the same pink words.",
  },
  steps: {
    'lost-in-translation': {
      camera: { position: [0, 3.6, 9], target: [0, 2, 0] },
      highlight: ['gap'],
      keyTerm: 'Language gap',
      description:
        'The two bubbles hold different words for the same things, so a grey question mark hangs between them. Every conversation has to be translated, one way or the other.',
    },
    'one-shared-language': {
      camera: { position: [0, 4, 8], target: [0, 2.8, 0] },
      highlight: ['shared'],
      keyTerm: 'Ubiquitous Language',
      description:
        "The two bubbles float together and merge into one above the middle. It holds the café's teal words. The code's pink words drop out and land in a pile on the floor: the words not to say.",
    },
    'write-it-down': {
      camera: { position: [-1.5, 3.4, 8], target: [0, 1.4, -0.4] },
      highlight: ['glossary'],
      keyTerm: 'Glossary',
      description:
        'The shared words settle, one per row, onto a yellow board standing between the barista and the developer: the glossary, kept next to the code.',
    },
    'make-the-code-speak-it': {
      camera: { position: [3.5, 3.2, 7], target: [2.6, 1.3, -0.4] },
      highlight: ['code'],
      keyTerm: 'Rename',
      description:
        "The developer's code screen changes: its pink words turn teal, one for one, until it shows exactly the words on the glossary board.",
    },
    'keep-it-alive': {
      camera: { position: [0, 4, 9.5], target: [0.8, 1.6, -0.3] },
      highlight: ['new-word', 'glossary', 'code'],
      keyTerm: 'A living language',
      description:
        'A new orange word drops in from above, onto the glossary board and the code screen at the same time. When the café starts using a new word, the code takes it too.',
    },
  },
  hotspots: [
    {
      id: 'glossary',
      label: 'The glossary',
      explanation: "The café's words, written down next to the code in GLOSSARY.md.",
      position: [0, 1.4, -0.6],
    },
    {
      id: 'code',
      label: 'The code',
      explanation: 'Class, method and variable names that use the same words as the glossary.',
      position: [2.6, 1.3, -0.4],
    },
  ],
});
