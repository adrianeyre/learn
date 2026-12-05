import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Bash Scripting · Functions — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café’s long sales report as one tall stack of lines, then as small named function boxes that take arguments, keep local variables and hand back values and statuses, called in turn by main',
  fallback: {
    image: '/scenes/bash-scripting-functions.svg',
    alt: 'Three panels. First, "One long script": a tall stack of grey lines, two of them orange because they repeat the same pence-to-pounds sum. Second, "One function": a violet box called money takes an orange argument, 12190, in at the top, keeps a teal local variable inside it, and hands back 121.90 out of the side to be caught with $( ); a small light on top shows its return status, teal for 0. Third, "Refactored": a column of seven small violet function boxes, money, has_export, count_orders, takings, busyness, best_sellers and payments, sits above a yellow main bar that calls each one; beside them, two identical report cards, before and after, are joined by an equals sign.',
  },
  initial: {
    camera: { position: [0, 4.5, 9.5], target: [0, 1, 0] },
    description:
      'A tall stack of grey slabs stands on the left: the lines of the café’s sales report, one long run from top to bottom. Two of the slabs are orange: they do the same pence-to-pounds sum twice.',
  },
  steps: {
    'define-and-call': {
      camera: { position: [-0.5, 4, 8.5], target: [-0.5, 1, 0] },
      highlight: ['function', 'call'],
      keyTerm: 'Function',
      description:
        'A violet box appears beside the stack: a function, a group of commands with a name. A yellow slab in the stack is a call: when the shell reaches it, the commands in the box run.',
    },
    'function-arguments': {
      camera: { position: [0.5, 4, 7], target: [0.5, 1.2, 0] },
      highlight: ['args'],
      keyTerm: 'Arguments',
      description:
        'Orange blocks drop into the top of the violet box: the arguments typed after the function’s name. Inside the box, the first one is $1 and there are $# of them, whatever the script itself was given.',
    },
    'local-variables': {
      camera: { position: [0.5, 3.5, 6.5], target: [0.5, 0.8, 0] },
      highlight: ['local', 'global'],
      keyTerm: 'local',
      description:
        'The violet box turns to glass. Inside it is a teal block, a local variable that only the function can see. The orange day block outside, the script’s own variable, stays exactly as it was.',
    },
    'return-values': {
      camera: { position: [1.2, 4, 7.5], target: [1.2, 1, 0] },
      highlight: ['value', 'status'],
      keyTerm: 'Print a value, return a status',
      description:
        'A teal block slides out of the side of the box: the value it prints, caught with $( ) into a variable. A small light on top of the box shows its return status: teal for 0, success, and pink for any other number, failure.',
    },
    'refactor-the-report': {
      camera: { position: [0.5, 5, 10], target: [0.5, 0.8, 0] },
      highlight: ['functions', 'main', 'same'],
      keyTerm: 'Refactoring',
      description:
        'The tall stack is gone. In its place, seven small violet function boxes sit in a row above a yellow main bar that calls each one in turn. On the right, the report before and after the change stand side by side, both teal: they print exactly the same.',
    },
  },
  hotspots: [
    {
      id: 'function-box',
      label: 'A function',
      explanation:
        'A named group of commands, such as money or has_export. Defining it runs nothing; each call runs its commands with the arguments you give it.',
      position: [0.5, 1.4, 0],
    },
    {
      id: 'main-bar',
      label: 'main',
      explanation:
        'The function that does the script’s real work by calling the others. The last line of the file, main "$@", runs it with the script’s own arguments.',
      position: [0, 0.2, 1.2],
    },
    {
      id: 'reports',
      label: 'Before and after',
      explanation:
        'Refactoring changes a script’s shape, never what it prints. diff compares the old and new output and prints nothing when they match.',
      position: [3.6, 1, 0],
    },
  ],
});
