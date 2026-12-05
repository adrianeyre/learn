import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Software Architecture Styles · Layered Architecture — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café's app stacked in four layers, presentation, application, domain and data, with calls going only downwards",
  fallback: {
    image: '/scenes/software-architecture-styles-layered-architecture.svg',
    alt: 'Two panels. First, labelled Tangled: twelve blocks in four colours, purple, orange, teal and yellow, jumbled together in one heap. Second, labelled Layers: the same blocks sorted into four floors, stacked from the top: purple presentation, orange application, teal domain and yellow data. Down the left side, arrows point from each floor down to the one below it, and none point up. Down the right side, a pink rod marked oat milk runs through all four floors, touching one block on each.',
  },
  initial: {
    camera: { position: [0, 3.4, 11], target: [0, 1.6, 0] },
    description:
      "Twelve blocks in four colours lie jumbled together in one heap on the floor: purple, orange, teal and yellow, all mixed up. It's the café's app in one tangled file.",
  },
  steps: {
    'a-tangled-file': {
      camera: { position: [0, 3, 9], target: [0, 1, 0] },
      highlight: ['tangle'],
      keyTerm: 'A tangled file',
      description:
        'The heap lights up. Purple web code, orange use cases, teal rules and yellow database code are all pressed together, so you cannot pull one out without moving the others.',
    },
    'four-layers': {
      camera: { position: [0, 3.4, 11], target: [0, 2.4, 0] },
      highlight: ['presentation', 'application', 'domain', 'data'],
      keyTerm: 'Layers',
      description:
        'The blocks rise out of the heap and sort themselves into four floors, one colour each. From the top: purple presentation, orange application, teal domain and yellow data.',
    },
    'calls-go-one-way': {
      camera: { position: [-3, 3.4, 10], target: [-1.5, 2.4, 0] },
      highlight: ['calls'],
      keyTerm: 'Calls go downwards',
      description:
        'Down the left side, three slate arrows light up, each pointing from one floor down to the floor below it. No arrow points up.',
    },
    'reorganise-into-layers': {
      camera: { position: [1, 2.6, 9], target: [0, 2, 0] },
      highlight: ['domain', 'calls'],
      keyTerm: 'Refactor',
      description:
        'The teal domain floor lights up in the middle of the stack. Arrows reach it from above, but none leave it, so its rules can be tested on their own.',
    },
    'anaemic-layers': {
      camera: { position: [0, 3, 8.5], target: [0, 2.4, 0] },
      highlight: ['pass-through'],
      keyTerm: 'Anaemic layer',
      description:
        'The middle block of the orange application floor turns to pale glass. A thin slate rod runs straight through it, from presentation down to data: a layer that only passes the call on.',
    },
    'changes-that-cut-across': {
      camera: { position: [3, 3.2, 9.5], target: [1.5, 2.4, 0] },
      highlight: ['oat-milk'],
      keyTerm: 'A change in every layer',
      description:
        'A pink rod for oat milk rises up the right-hand side and passes through all four floors. The right-hand block on every floor lights up: one small feature, a change in every layer.',
    },
  },
  hotspots: [
    {
      id: 'domain',
      label: 'The domain layer',
      explanation: "The café's rules, in cafe/domain/models.py: prices, stamps and stock levels.",
      position: [-2.2, 1.9, 0],
    },
    {
      id: 'data',
      label: 'The data layer',
      explanation: 'SQLite tables and SQL, in cafe/data/: one repository per table.',
      position: [-2.2, 0.9, 0],
    },
  ],
});
