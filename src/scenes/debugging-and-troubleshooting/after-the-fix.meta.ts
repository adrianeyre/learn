import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Debugging & Troubleshooting · After the Fix — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. The 5 Whys as a staircase going down, from the symptom (the café ran out of milk, pink,
 * the tallest block) to the root cause (no test on the edge, violet, at the bottom). A regression test is laid at
 * the bottom, the café's other rules are checked behind, and a write-up and a commit bundle it all together.
 */
export default defineSceneMeta({
  title:
    "The 5 Whys as a staircase digging down from the symptom, the café running out of milk, to the root cause, an untested edge, ending in a regression test, checks of the café's other rules, a blameless write-up and a commit",
  fallback: {
    image: '/scenes/debugging-and-troubleshooting-after-the-fix.svg',
    alt: 'A staircase of six blocks going down from left to right. The tallest, in pink, is the symptom: "We ran out of milk on Sunday". Each step down is labelled with a why: 1 "No milk was ordered on Saturday night", 2 "The stock report didn\'t list milk", 3 "to_reorder used < where the rule is at or below" (marked "immediate cause"), 4 "The rule was only in a docstring", and at the bottom, in violet, 5 "No test tried a level exactly on the line" (marked "root cause"). At the foot of the stairs a teal block reads "Regression test: milk = 4000 → [milk]: failed on the bug, passes on the fix". Behind, three small teal ticks are labelled "Same bug elsewhere? happy hour 15:00 and 17:00, points at 99p and £1, the last 30 croissants: all right". In front, a note reads "Blameless write-up: what happened, why, what we changed, what next", and an orange band ties the fix, the test and the write-up into one commit: "Reorder stock at its reorder level, not only below it".',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 1, 0] },
    description:
      'The café has fixed its stock report. Before calling it done, there is digging to do: from what people noticed down to why it was possible.',
  },
  steps: {
    'the-fix-is-not-the-finish': {
      camera: { position: [-1, 5, 10], target: [-1, 1.2, 0] },
      highlight: ['symptom', 'cause'],
      keyTerm: 'After the fix',
      description:
        'A tall pink block is the symptom, the café running out of milk, and a lower block is the < in to_reorder that caused it. Fixing the < is where the work after the fix begins.',
    },
    'symptom-and-root-cause': {
      camera: { position: [0, 5, 10], target: [0, 1, 0] },
      highlight: ['symptom', 'cause', 'root'],
      keyTerm: 'Root cause',
      description:
        'Three layers: the symptom at the top in pink, the immediate cause in the middle, and the root cause at the bottom in violet, the untested edge of the rule.',
    },
    'five-whys': {
      camera: { position: [0, 6, 9], target: [0, 1, 0] },
      highlight: ['whys'],
      keyTerm: '5 Whys',
      description:
        'The gaps fill in to make a staircase going down. Each step is one why, backed by evidence, from "we ran out of milk" to "no test tried a level exactly on the line".',
    },
    'regression-test': {
      camera: { position: [4, 4, 7], target: [3.2, 0.4, 0] },
      highlight: ['test'],
      keyTerm: 'Regression test',
      description:
        'At the foot of the stairs a teal block is laid: the regression test with milk at exactly 4000 ml. It failed on the bug and passes on the fix.',
    },
    'same-bug-elsewhere': {
      camera: { position: [1, 6, -7], target: [0.5, 0.4, -1.8] },
      highlight: ['relatives'],
      keyTerm: 'Same bug elsewhere',
      description:
        "Behind the stairs, three small blocks for the café's other rules with edges, happy hour, points and the last croissants, each checked on its edge and turned teal.",
    },
    'blameless-write-up': {
      camera: { position: [1, 5, 9], target: [1.5, 0.3, 1.8] },
      highlight: ['write-up'],
      keyTerm: 'Blameless write-up',
      description:
        'A note appears in front of the stairs: the write-up, with what happened, the 5 Whys, what changed and what next. It is about the code and the checks, never a person.',
    },
    'commit-message': {
      camera: { position: [3, 5, 8], target: [2.5, 0.4, 1] },
      highlight: ['commit', 'test', 'write-up'],
      keyTerm: 'Commit message',
      description:
        'An orange band ties the fix, the regression test and the write-up together in one commit, whose message says what it does and why.',
    },
  },
  hotspots: [],
});
