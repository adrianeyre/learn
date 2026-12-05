import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Domain-Driven Design · What DDD Is For — Scene data (no Three.js): per-Step camera and descriptions, Hotspots
 * and the static fallback picture.
 */
export default defineSceneMeta({
  title: "The café's counter, kitchen and stockroom, with the software's model of them floating above",
  fallback: {
    image: '/scenes/ddd-what-ddd-is-for.svg',
    alt: "Three panels. First: the café's counter, kitchen and stockroom stand in a row on the floor, and above each one floats a matching block of the same colour, the software's model of it. Second: the three model blocks have been swallowed by one big grey block, the System, with pink wires running down to all three parts of the café. Third: the model is split again into three matching blocks, one above each part of the café, and a small purple tea stall stands to one side with no model above it at all.",
  },
  initial: {
    camera: { position: [0, 4.5, 10], target: [0, 1.8, 0] },
    description:
      "Three parts of the café stand in a row on the floor: an orange counter with a till, a teal kitchen and a yellow stockroom with shelves of milk. Above each one floats a block of the same colour: the software's model of it.",
  },
  steps: {
    'the-domain': {
      camera: { position: [0, 4.5, 10], target: [0, 1.8, 0] },
      highlight: ['counter', 'kitchen', 'stockroom', 'model'],
      keyTerm: 'Domain and model',
      description:
        "Down below is the domain: the café's counter, kitchen and stockroom. Up above is the model: one block for each part, in the same colour, joined to it by a faint thread. Each part of the café has an obvious place in the code.",
    },
    'get-the-practice-repo': {
      camera: { position: [0, 5, 9], target: [0, 2.2, 0] },
      highlight: ['system'],
      keyTerm: 'One System',
      description:
        "The practice repository's till isn't built like that. The three model blocks are swallowed by one big grey block, the System, floating over the middle of the café.",
    },
    'the-tangled-till': {
      camera: { position: [3, 5.5, 8], target: [0, 2.6, 0] },
      highlight: ['system', 'wires'],
      keyTerm: 'Big ball of mud',
      description:
        'Pink wires run from the one grey System down to the counter, the kitchen and the stockroom at once. A change to any part of the café means touching the same tangled block.',
    },
    'when-words-drift': {
      camera: { position: [0, 5, 10], target: [0.8, 2.2, 0] },
      highlight: ['system'],
      keyTerm: 'Language gap',
      description:
        "The grey System drifts up and away to one side, so it no longer sits above any part of the café. Its words have drifted from the café's words, and every question about the café now needs translating.",
    },
    'what-ddd-is': {
      camera: { position: [-2, 5, 9.5], target: [0, 2, 0] },
      highlight: ['model'],
      keyTerm: 'Domain-Driven Design',
      description:
        'The grey System is gone. The model splits back into three blocks, orange, teal and yellow, each floating straight above the part of the café it describes and joined to it again.',
    },
    'is-it-worth-it': {
      camera: { position: [2, 6.5, 13], target: [1, 1.4, 0.5] },
      highlight: ['tea-stall'],
      keyTerm: 'Worth it?',
      description:
        'The camera pulls back. Beside the café stands a small purple tea stall that sells one drink at one price. Nothing floats above it: something that simple needs no model of its own.',
    },
  },
  hotspots: [
    {
      id: 'model',
      label: 'The model',
      explanation: "The software's simplified picture of the café, one piece for each part.",
      position: [0, 3.2, 0],
    },
    {
      id: 'system',
      label: 'The tangled System',
      explanation: 'One class that takes orders, gives points and runs the stockroom, all at once.',
      position: [0, 3.2, 0],
    },
  ],
});
