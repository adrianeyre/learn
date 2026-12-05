import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Clean Code · Code That's Easy to Review — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. One huge grey crate, a pull request labelled "Updates", sits in front of a reviewer. A
 * pink block, the hidden staff discount change, is buried inside it. The crate splits into three small, coloured
 * commits on a track, each with a label; the pink block is lifted out on its own; a description card stands at the
 * front of the track; and speech blocks between the reviewer and the commits turn from grey to teal as comments
 * become kind and specific.
 */
export default defineSceneMeta({
  title:
    'One huge pull request splitting into three small, focused commits with clear labels, with a hidden change lifted out and a reviewer whose comments turn kind and specific',
  fallback: {
    image: '/scenes/clean-code-code-thats-easy-to-review.svg',
    alt: 'Two panels. First, "One big commit": a single large grey crate labelled "Updates", 4 files and 37 lines, in front of a reviewer figure with a question mark. A small pink block, "STAFF 30%", is half hidden inside the crate. Second, "Small commits": three small coloured blocks in a row on a track, labelled "Move the item label", "Add gift receipts" and "Print with --gift", each with 1 or 2 files. A description card stands at the front of the track reading what, why, how to check. The pink block stands apart, on its own, with a reviewer\'s teal speech bubble beside it reading "Was this meant to be in this PR?". A teal light reads "23 passed".',
  },
  initial: {
    camera: { position: [0, 6.5, 10.5], target: [0, 0.8, 0] },
    description:
      'A huge grey crate stands on a track in front of a reviewer: one pull request, one commit, called "Updates".',
  },
  steps: {
    'reviewers-are-readers': {
      camera: { position: [-2.5, 5, 8], target: [-1, 0.9, 0] },
      highlight: ['reviewer'],
      keyTerm: 'Code review',
      description:
        'The reviewer lights up: the first reader of every change. They have limited time, and the crate in front of them is big.',
    },
    'one-big-commit': {
      camera: { position: [1, 5.5, 8], target: [0.5, 1, 0] },
      highlight: ['big', 'hidden'],
      keyTerm: 'One big commit',
      description:
        'A small pink block pokes up out of the crate, from among the gift receipt pieces: the staff discount, changed from 25% to 30%, that nobody was looking for.',
    },
    'small-focused-commits': {
      camera: { position: [0, 6, 9.5], target: [0, 0.6, 0] },
      highlight: ['commits'],
      keyTerm: 'Small, focused commits',
      description:
        'The crate splits into three small blocks in a row along the track: a violet refactor, an orange feature, and a yellow command-line option. Each is one idea.',
    },
    'commit-messages': {
      camera: { position: [0, 5, 7.5], target: [0, 1.2, 0] },
      highlight: ['labels'],
      keyTerm: 'Commit messages',
      description:
        'A label rises above each small block, saying what it does and why. The reviewer can read the story of the change before opening any code.',
    },
    'split-your-work': {
      camera: { position: [3, 5.5, 8], target: [3, 0.8, 0] },
      highlight: ['hidden'],
      keyTerm: 'git add -p',
      description:
        'The pink block is lifted out of the line and set apart on its own. Staged piece by piece, unrelated work never rides along in the wrong commit.',
    },
    'pull-request-description': {
      camera: { position: [-3, 5, 8], target: [-3, 1, 1] },
      highlight: ['description'],
      keyTerm: 'Pull request description',
      description:
        'A card stands up at the front of the track: what changed, why, how to check it, and what is not included. The reviewer knows what to expect.',
    },
    'review-kindly': {
      camera: { position: [-1, 5.5, 9], target: [-1, 1, 1.5] },
      highlight: ['comments'],
      keyTerm: 'Kind and specific',
      description:
        'Speech blocks float between the reviewer and the commits. Grey, vague ones turn teal as they become kind and specific, each pointing at one block.',
    },
    'being-reviewed': {
      camera: { position: [0, 6.5, 10.5], target: [0, 0.6, 0.5] },
      highlight: ['commits', 'tests'],
      keyTerm: 'Ready to merge',
      description:
        'The whole track: three small labelled commits, a description card, teal comments answered, the pink change set aside for its own review, and a teal light showing the tests pass.',
    },
  },
  hotspots: [],
});
