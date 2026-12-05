import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Object-Oriented Programming · Composition over Inheritance — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. A class tree grows across the floor from a slate MenuItem block:
 * Drink, then orange Latte and Cappuccino, then yellow oat-milk and violet extra-shot children, then two-coloured
 * oat-and-extra-shot grandchildren. A field of small pink cubes bursts out in front of it, the classes soya milk,
 * syrup and options on tea would need. Then the option classes sink, and one Drink block stands beside a shelf of
 * parts (yellow oat and teal soya milk, violet shot and pink syrup), which stack onto a latte, a cappuccino and a tea.
 */
export default defineSceneMeta({
  title:
    'An inheritance tree of drink classes that explodes as options are added, then collapses into drinks that each hold a milk and a list of extras',
  fallback: {
    image: '/scenes/oop-composition-over-inheritance.svg',
    alt: 'Two panels. First, "lesson-8-start: 12 classes": a tree of class boxes. MenuItem at the top, then Drink and Food, then Latte and Cappuccino, then OatLatte, ExtraShotLatte, OatCappuccino and ExtraShotCappuccino, then OatExtraShotLatte and OatExtraShotCappuccino at the bottom. Beside it, a grid of 28 faint pink boxes labelled "soya, syrup and tea: 36 drink classes". Second, "lesson-8-done: 6 classes": a Drink box with arrows labelled "has a milk" and "has extras" pointing to small parts: yellow OAT and teal SOYA milks, violet EXTRA_SHOT and pink SYRUP extras. Below, three drinks are built from parts: latte+oat+shot £4.20, cappuccino+shot £3.70 and tea+soya+syrup £3.10.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.6, -0.5] },
    description:
      'A slate block stands at the back: MenuItem. In front of it, a Drink block inherits from it. Every drink on the menu is a Drink, and a Drink is a MenuItem.',
  },
  steps: {
    'options-the-hard-way': {
      camera: { position: [0, 7.5, 10], target: [0, 0.6, -1] },
      highlight: ['option-classes'],
      keyTerm: 'A class for every mix',
      description:
        'The tree grows forward. Latte and Cappuccino in orange, then a yellow oat-milk child and a violet extra-shot child for each, then a yellow-and-violet grandchild for oat milk with an extra shot. Twelve classes, five levels deep at the bottom.',
    },
    'why-the-tree-is-brittle': {
      camera: { position: [0, 9, 12], target: [0, 0.4, 1] },
      highlight: ['explosion'],
      keyTerm: 'Class explosion',
      description:
        'A field of small pink cubes bursts out in front of the tree: the 28 more classes soya milk, syrup and options on tea would need, 36 drink classes in all. Each new kind of option multiplies the tree.',
    },
    'has-a-not-is-a': {
      camera: { position: [0, 6, 9.5], target: [0, 0.6, 0] },
      highlight: ['parts'],
      keyTerm: 'Has-a',
      description:
        'The pink cubes and every option class sink away. One Drink block is left, beside a shelf of small parts: yellow oat and teal soya milk, a violet extra shot and pink vanilla syrup. A drink has a milk and has extras; it is not one.',
    },
    'delegate-to-the-parts': {
      camera: { position: [0, 5.5, 8.5], target: [0, 0.8, 1] },
      highlight: ['drinks'],
      keyTerm: 'Delegation',
      description:
        'Parts stack onto three drinks at the till: a latte with oat milk and a shot, a cappuccino with a shot, and a tea with soya milk and syrup. Each drink adds up its price by asking the parts on top of it.',
    },
    'choosing-inheritance-or-composition': {
      camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
      highlight: ['menu-item', 'drinks'],
      keyTerm: 'Is-a or has-a',
      description:
        'Both tools in one picture. At the back, Drink still inherits from MenuItem: a real, one-level is-a. In front, each drink holds its options as parts. Inheritance for what a thing is; composition for what it has.',
    },
  },
  hotspots: [],
});
