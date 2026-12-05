import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Debugging & Troubleshooting · Narrowing It Down — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture. Saturday's 64 orders stand in a long row; each halving drops the half that works,
 * until only order 1243 is left. Behind them, the day report's pipeline of five steps is halved the same way, with
 * the bills stubbed.
 */
export default defineSceneMeta({
  title:
    "Saturday's 64 orders in a long row, halved again and again until only order 1243, the one that breaks the till, is left; behind them, the day report's steps halved with a stub",
  fallback: {
    image: '/scenes/debugging-and-troubleshooting-narrowing-it-down.svg',
    alt: 'Six rows of blocks, one under another. The top row is 64 orders, all the same. Each row below keeps only the half that still breaks the day report: 33 to 64 (32 orders), 33 to 48 (16), 41 to 48 (8), 41 to 44 (4), 43 to 44 (2), and at the bottom one pink block, order 1243, labelled "qty: "2" is text, not a number". Beside the rows, a count reads 64, 32, 16, 8, 4, 2, 1: six tests. Below, the day report\'s five steps in a line: bills (stubbed, grey, "£0"), takings, points, top sellers (pink, still breaks) and busiest hour (teal, works). A caption reads: keep the half that breaks, throw away the half that works.',
  },
  initial: {
    camera: { position: [0, 5, 12], target: [0, 0.5, 0] },
    description: "An empty counter. Saturday's orders are about to be laid out in a row, one block for each order.",
  },
  steps: {
    'one-in-a-crowd': {
      camera: { position: [0, 4, 11], target: [0, 0.5, 0] },
      highlight: ['orders'],
      keyTerm: 'One in a crowd',
      description:
        "Saturday's 64 orders stand in a long row, all looking the same. One of them breaks the day report, but the traceback doesn't say which.",
    },
    'halve-the-input': {
      camera: { position: [2, 4, 10], target: [2, 0.5, 0] },
      highlight: ['kept'],
      keyTerm: 'Halve the input',
      description:
        'The first 32 orders work, so they sink out of sight. The 32 that still break are left: one test has halved the search.',
    },
    'keep-halving': {
      camera: { position: [0.6, 2.5, 5], target: [0.6, 0.5, 0] },
      highlight: ['bad-order'],
      keyTerm: 'Keep halving',
      description:
        '32, 16, 8, 4, 2, then one: after six halvings only order 1243 is left, glowing pink. It is the one order that breaks the report on its own.',
    },
    'delta-debugging': {
      camera: { position: [0.6, 2.5, 5], target: [0.6, 0.6, 0] },
      highlight: ['quantity'],
      keyTerm: 'Delta debugging',
      description:
        'Order 1243 opens into its parts: two items and their quantities. Taking parts away while it still breaks leaves one small pink block: a quantity written as text.',
    },
    'halve-the-code': {
      camera: { position: [0, 4, 9], target: [0, 0.8, -2] },
      highlight: ['stub', 'sellers'],
      keyTerm: 'Stub and comment out',
      description:
        "Behind the orders, the day report's five steps stand in a line. The bills step turns grey, stubbed to a £0 bill, and the crash moves to top sellers, which glows pink. The busiest hour, in teal, works.",
    },
    'check-your-assumptions': {
      camera: { position: [0.6, 2.5, 5], target: [0.6, 0.6, 0] },
      highlight: ['quantity'],
      keyTerm: 'Check assumptions',
      description:
        'The quantity block turns from pink to teal: read with int(), the text "2" becomes the number 2, where it comes in, and every step after it works.',
    },
    'what-to-halve': {
      camera: { position: [0, 5, 12], target: [0, 0.5, -1] },
      highlight: ['orders', 'pipeline'],
      keyTerm: 'Halve anything',
      description:
        'The whole day is back, all working, with the report steps behind it. Input, code, settings or history: anything you can split in two and test can be halved.',
    },
  },
  hotspots: [],
});
