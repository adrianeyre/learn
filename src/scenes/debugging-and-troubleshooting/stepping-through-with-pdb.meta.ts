import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Debugging & Troubleshooting · Stepping Through with pdb — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. The lines of stock.py's use() stand like a page of code, a yellow
 * cursor rests on the current line, a pink marker shows a breakpoint, a teal bar beside the code is the variable
 * `needed` (2, then 500, then 9000), and a tower of frames on the right is the call stack.
 */
export default defineSceneMeta({
  title:
    "pdb stepping through the café's use() function: a cursor pausing on a breakpoint and moving line by line, while the variable needed grows from 2 to 500 to 9000 and the call stack stands beside it",
  fallback: {
    image: '/scenes/debugging-and-troubleshooting-stepping-through-with-pdb.svg',
    alt: 'On the left, the lines of use() in stock.py, lines 61 to 66: for line in order.lines; needed = line.qty; for ingredient, per_item in the recipe; needed *= per_item; if needed > left[ingredient]; raise OutOfStock. A pink dot marks a breakpoint on line 64, and a yellow arrow, the current line, points at it. In the middle, three bars show needed at each pause: 2 (before the milk turn), 500 (after milk, right), and a tall pink bar, 9000 (after coffee beans, wrong: it should be 36). On the right, the call stack as a tower: <frozen runpy>, __main__.py main, stock, and use on top, with arrows labelled u (up) and d (down). A caption reads: pause, look, step: the arrow line has not run yet.',
  },
  initial: {
    camera: { position: [0, 4, 11], target: [0, 2, 0] },
    description:
      "The lines of the café's use() function stand like a page of code. Nothing is paused yet: the program is about to run under pdb.",
  },
  steps: {
    'pause-the-program': {
      camera: { position: [-1.5, 3.5, 8], target: [-1.5, 2.2, 0] },
      highlight: ['cursor'],
      keyTerm: 'Pause',
      description:
        'A yellow cursor appears beside the first line: the program is paused there. Nothing below the cursor has run yet, and every variable so far can be looked at.',
    },
    'post-mortem': {
      camera: { position: [0, 4, 9], target: [0, 2, 0] },
      highlight: ['exception', 'needed'],
      keyTerm: 'Post-mortem',
      description:
        'The cursor jumps to the raise line and a pink block lands on the call stack: the crash. In post-mortem, the bar for needed stands at 9000, far taller than the 36 two lattes need.',
    },
    'the-core-commands': {
      camera: { position: [-1, 4, 9], target: [-0.5, 2, 0] },
      highlight: ['cursor', 'stack'],
      keyTerm: 'n, s, c, p',
      description:
        'The cursor sits on the line that sets needed. n moves it down one line, s dives into a call, c runs on, and p reads a value; the tower on the right is the stack that w, u and d walk.',
    },
    'step-into-a-function': {
      camera: { position: [0, 3.5, 8.5], target: [0, 2, 0] },
      highlight: ['cursor', 'needed'],
      keyTerm: 'Step into',
      description:
        'Stepped into use(), the cursor moves one line at a time. The bar for needed rises from 2 to 500 after the milk line: right for two lattes.',
    },
    'breakpoint-in-your-code': {
      camera: { position: [1.5, 4, 9], target: [1, 2.2, 0] },
      highlight: ['breakpoint', 'needed', 'stack'],
      keyTerm: 'breakpoint()',
      description:
        'A pink breakpoint marker sits at the top of the inner loop. On the coffee beans turn the cursor stops there again, and needed is still 500 when it should start at 2. On the right, the stack pointer moves up to stock() and back down.',
    },
    'conditional-breakpoints': {
      camera: { position: [-1.5, 3.5, 8], target: [-1, 2, 0] },
      highlight: ['breakpoint', 'needed'],
      keyTerm: 'Conditional breakpoint',
      description:
        'The breakpoint moves to the check line and only stops for coffee beans: the milk turn passes straight through, and the cursor stops with needed at 9000.',
    },
    'post-mortem-in-tests': {
      camera: { position: [2, 4, 9], target: [1.5, 2, 0] },
      highlight: ['test-frame'],
      keyTerm: 'pytest --pdb',
      description:
        "An orange block beside the stack is the regression test's frame, which called use(). The test failed and pdb opened in post-mortem; with the fix in, needed is 36 for the coffee beans, and the bar shrinks back to teal.",
    },
    'ide-debuggers': {
      camera: { position: [0, 4, 11], target: [0, 2, 0] },
      highlight: ['cursor', 'breakpoint', 'stack'],
      keyTerm: 'Same ideas',
      description:
        'The whole picture: code with a breakpoint and a cursor, a variable you can watch, and the call stack. An IDE debugger draws exactly these with a red dot, a highlighted line and Variables and Call Stack panels.',
    },
  },
  hotspots: [],
});
