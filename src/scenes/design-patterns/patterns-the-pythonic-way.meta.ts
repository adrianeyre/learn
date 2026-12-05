import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Design Patterns · Patterns the Pythonic Way — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A heavy toolbox of one-method classes shrinking to a row of small functions that do the same jobs',
  fallback: {
    image: '/scenes/design-patterns-patterns-the-pythonic-way.svg',
    alt: 'Two panels joined by an arrow. Before: a heavy grey toolbox holds four big purple boxes, each a discount class with a single small yellow method tab on top. After: the toolbox has shrunk to a thin tray of small green tiles, the discounts as plain functions, and one tile, happy_hour, sits on top of the orange order block. Below, a grey kitchen block has three different listeners: a yellow screen, a pink bell and a row of small tiles for a list.',
  },
  initial: {
    camera: { position: [0, 4, 10], target: [0, 0.8, 0] },
    description:
      'On the left, a heavy grey toolbox holds four big purple boxes: the café’s discount classes. In the middle is the orange order. On the right is the grey kitchen.',
  },
  steps: {
    'functions-are-objects': {
      camera: { position: [-2.5, 3.5, 6.5], target: [-3, 0.8, 0] },
      highlight: ['toolbox'],
      keyTerm: 'First-class functions',
      description:
        'The toolbox lights up. Each big purple box is a discount class with just one small yellow tab on top: its single apply method. A whole box, only to carry one method.',
    },
    'strategy-as-functions': {
      camera: { position: [-1.5, 3.5, 7.5], target: [-1.5, 0.6, 0] },
      highlight: ['functions', 'order'],
      keyTerm: 'Strategy as functions',
      description:
        'The toolbox shrinks to a thin tray, and the four big boxes become four small green tiles: no_discount, happy_hour, loyalty and staff, now plain functions. One of them, happy_hour, sits on top of the orange order, which simply calls it.',
    },
    'observer-with-callables': {
      camera: { position: [3, 3.5, 7], target: [3.5, 0.8, 0.3] },
      highlight: ['kitchen', 'listeners'],
      keyTerm: 'Any callable',
      description:
        'The kitchen lights up with three listeners of three different shapes: a yellow screen (a bound method), a small pink bell (a lambda) and a row of tiny green tiles (a list’s append). The kitchen just calls each one.',
    },
    closures: {
      camera: { position: [0, 3.5, 7.5], target: [0, 0.6, 1.5] },
      highlight: ['maker', 'made'],
      keyTerm: 'Closure',
      description:
        'In front of the order, a purple maker block stands beside two new green tiles of different heights: percent_off(10) and percent_off(50). The maker builds discount functions, and each one remembers its own percentage.',
    },
    decorators: {
      camera: { position: [0, 3, 5.5], target: [0, 0.8, 0] },
      highlight: ['wrapper'],
      keyTerm: '@decorator',
      description:
        'A see-through yellow shell closes around the green function tile on the order. A Python decorator wraps a function in a new one that adds something, like printing a line, then calls the original inside.',
    },
    'what-stays-a-class': {
      camera: { position: [0, 4, 9], target: [0, 0.8, 1] },
      highlight: ['command', 'state'],
      keyTerm: 'What stays a class',
      description:
        'Two purple classes stay at the front: a command box with three yellow method tabs (execute, undo and describe) and a stack of order stages. Several methods and a memory mean a class still earns its place.',
    },
  },
  hotspots: [],
});
