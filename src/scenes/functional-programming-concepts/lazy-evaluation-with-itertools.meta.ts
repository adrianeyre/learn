import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Functional Programming Concepts · Lazy Evaluation with itertools — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. A slate conveyor belt runs off into the distance, carrying an endless
 * row of teal receipts. Beside it, an orange memory tower stands tall for the eager report. A violet islice gate lets
 * three receipts through; a used-up belt runs empty; groupby colours each receipt's run of lines and an accumulate
 * bar rises; yellow files feed the belt one after another through chain; finally the memory tower shrinks to a stub
 * beside a violet summary box.
 */
export default defineSceneMeta({
  title:
    'An endless conveyor belt of receipts, with only the few that are needed pulled through islice and groupby, beside a memory tower that shrinks when the report goes lazy',
  fallback: {
    image: '/scenes/functional-programming-concepts-lazy-evaluation-with-itertools.svg',
    alt: 'Two panels. First, "Eager: a tuple of every sale": a tall orange tower of stacked receipts labelled "78.6 MB for 200,000 lines". Second, "Lazy: one line at a time": three yellow files labelled "chain" feed a grey conveyor belt of teal receipts that runs off to the right with dots, "for ever". A violet gate labelled "islice(…, 3)" lets only three receipts through. Further along, the receipts are coloured in runs by receipt number under a label "groupby: R001, R002, R003", then pass into a violet box labelled "summary" beside a rising orange bar labelled "accumulate: 320, 580, 1090 …". A short orange stub beside it is labelled "1.1 MB".',
  },
  initial: {
    camera: { position: [0, 7, 13], target: [0, 0.6, 0] },
    description: 'An empty floor, with room for a conveyor belt of receipts.',
  },
  steps: {
    'eager-and-lazy': {
      camera: { position: [0, 6.5, 12], target: [0, 0.6, 0] },
      highlight: ['tower', 'belt'],
      keyTerm: 'Eager and lazy',
      description:
        'On the left, every receipt stacked in one orange tower: eager, all at once. On the right, a grey conveyor belt that hands over one teal receipt at a time: lazy.',
    },
    'measure-the-memory': {
      camera: { position: [-3.5, 5.5, 9], target: [-4, 1.6, 0] },
      highlight: ['tower'],
      keyTerm: 'Peak memory',
      description:
        'The orange tower grows tall: 200,000 lines held at once, and a second copy paired with their prices. That is about 79 MB of memory.',
    },
    'infinite-iterators': {
      camera: { position: [2, 6, 11], target: [2, 0.6, 0] },
      highlight: ['islice'],
      keyTerm: 'islice',
      description:
        'The belt runs off into the distance with no end. A violet gate, islice, lets three receipts through and then closes. The rest are never made.',
    },
    'read-only-once': {
      camera: { position: [3, 5.5, 9], target: [3, 0.4, 0] },
      highlight: ['empty'],
      keyTerm: 'Used up',
      description:
        'Read the same belt a second time and it comes up empty: a pink tray where the receipts used to be. An iterator can only be read once.',
    },
    'groupby-and-accumulate': {
      camera: { position: [2, 6, 10], target: [2, 0.8, 0] },
      highlight: ['groups', 'accumulate'],
      keyTerm: 'groupby and accumulate',
      description:
        'The receipts on the belt light up in runs, one colour per receipt number: groupby. Beside them an orange bar rises a step for every receipt: accumulate, the running total.',
    },
    'chain-many-files': {
      camera: { position: [-3, 6, 10], target: [-3, 0.6, 0] },
      highlight: ['files'],
      keyTerm: 'chain',
      description:
        'Three yellow files line up at the start of the belt. chain feeds them on one after another, opening the next only when the one before is empty.',
    },
    'one-pass-report': {
      camera: { position: [0, 7, 13], target: [0, 0.6, 0] },
      highlight: ['summary', 'tower'],
      keyTerm: 'One pass',
      description:
        'Each receipt drops into a violet summary box at the end of the belt, which keeps only the running totals. The orange memory tower shrinks to a stub: about 1 MB.',
    },
    'when-to-be-lazy': {
      camera: { position: [0, 7, 13], target: [0, 0.6, 0] },
      highlight: ['belt', 'summary'],
      keyTerm: 'When to be lazy',
      description:
        'The whole belt runs: files in, one receipt at a time, a summary out. Lazy when the data is big or endless, and a plain tuple when it is small and read twice.',
    },
  },
  hotspots: [],
});
