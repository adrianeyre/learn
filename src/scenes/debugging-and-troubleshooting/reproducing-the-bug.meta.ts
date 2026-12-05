import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Debugging & Troubleshooting · Reproducing the Bug — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture. Alex's bug report is a tall stack of paper with its details (a phone, an app, a
 * voucher, a typed-in card) around it and a week of five day blocks in front. Step by step the noise falls away, the
 * week shrinks to Wednesday, then one order, and the stack shrinks into a three-line test that turns from pink to
 * teal.
 */
export default defineSceneMeta({
  title:
    'A big, messy bug report shrinking step by step, from a week of orders to one day, one order and finally a three-line test that fails, then passes',
  fallback: {
    image: '/scenes/debugging-and-troubleshooting-reproducing-the-bug.svg',
    alt: 'Four panels from left to right, joined by arrows. 1, "The report": a tall stack of paper labelled "Alex\'s email, nearly 280 words", surrounded by tags reading "paid by phone", "slow app", "STUDENT10?" and "card typed in", with "57 points" underneath. 2, "One day": five day blocks, Monday to Friday, with Wednesday highlighted and "3 points, should be 7". 3, "One order": a single order, 1611, card "lc-0042", with "LC-0042 gets 0 points". 4, "Three lines": a short card with club = LoyaltyClub(), club.add("lc-0042", 4) and club.balance("LC-0042"), shown first in pink, "assert 0 == 4, fails", and then in teal, "passes after the fix". A caption reads: reproduce it, shrink it, keep it as a failing test.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 1, 0] },
    description:
      "Alex's bug report stands in the middle as a tall stack of paper, with a week of orders, five day blocks, laid out in front of it.",
  },
  steps: {
    'why-reproduce': {
      camera: { position: [0, 5, 9], target: [0, 1.2, 0] },
      highlight: ['report'],
      keyTerm: 'Reproduction',
      description:
        "The report is all you have. Until you can make the bug happen yourself, you can't check any guess, or prove any fix.",
    },
    'reproduce-as-reported': {
      camera: { position: [0, 5, 8], target: [0, 0.6, 1.5] },
      highlight: ['days'],
      keyTerm: 'Reproduce as reported',
      description:
        'The five day blocks light up as the command from the report runs over all of them: 57 points, the same as Alex saw, and the same again the second time.',
    },
    'facts-from-noise': {
      camera: { position: [3, 6, 8], target: [0, 1, 0] },
      highlight: ['typed-in'],
      keyTerm: 'Facts and noise',
      description:
        'The details around the report are sorted. The phone, the slow app and the friends drop away, because the till never sees them. The typed-in card stays, glowing.',
    },
    'shrink-it': {
      camera: { position: [0, 5, 7], target: [0, 0.4, 1.5] },
      highlight: ['wednesday', 'order'],
      keyTerm: 'Shrinking',
      description:
        'Four of the five days slide away, leaving Wednesday. Then the day shrinks to a single order, 1611, with its card typed in lower case. The report stack shrinks with it.',
    },
    'minimal-repro': {
      camera: { position: [0, 4, 6], target: [0, 0.6, 0] },
      highlight: ['test'],
      keyTerm: 'Minimal repro',
      description:
        'All that is left is three short lines: a loyalty club, points added to lc-0042, and the balance of LC-0042. They glow pink, because the balance is 0 instead of 4.',
    },
    'failing-test': {
      camera: { position: [0, 4, 6], target: [0, 0.6, 0] },
      highlight: ['test'],
      keyTerm: 'Failing test',
      description:
        'The three lines become a test. It fails first, in pink, for the reason in the report. After the fix it turns teal, and a small block beside it marks the test that will now run every time.',
    },
    'when-it-wont-reproduce': {
      camera: { position: [0, 6, 9], target: [0, 0.8, 0] },
      highlight: ['computers'],
      keyTerm: 'Find the difference',
      description:
        "Two computers stand side by side, yours and the reporter's. When a bug won't reproduce, the job is to find what's different between them: the input, the version, the environment, the timing or the history.",
    },
  },
  hotspots: [],
});
