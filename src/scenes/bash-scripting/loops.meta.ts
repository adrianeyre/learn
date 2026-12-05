import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Bash Scripting · Loops: Scene data (no Three.js): per-Step camera and descriptions, Hotspots and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    'A loop as a violet block that items pass through one at a time: words, till exports and numbers, a test that keeps a while loop going, the stock list chopped into words by $(cat …), read whole by while read, and lines skipped by continue and stopped by break',
  fallback: {
    image: '/scenes/bash-scripting-loops.svg',
    alt: 'Three panels. First, "for": six teal till export blocks, 11-30 to 12-05, queue on a belt into a violet loop block, one at a time, beside the range 1 2 3. Second, "$(cat file)": the stock line "oat milk (l),3,6" breaks into three pink pieces, oat, milk and (l),3,6, so eight lines become 24 words. Third, "while IFS=, read -r": the same line stays whole and splits only at its commas into three fields, oat milk (l), 3 and 6; the comment and header lines are faded with the word continue, and a pink wall marked break stops the loop once the wanted item is found.',
  },
  initial: {
    camera: { position: [0, 4.5, 9.5], target: [0, 0.8, 0] },
    description:
      'A grey belt runs from left to right through a violet block: the loop. Whatever is on the belt goes through the loop one item at a time, and the lines inside the loop run once for each.',
  },
  steps: {
    'for-over-a-list': {
      camera: { position: [0, 4, 8], target: [0, 0.6, 0] },
      highlight: ['items', 'body'],
      keyTerm: 'for … in … do … done',
      description:
        'Two orange blocks, card and cash, wait on the belt. The violet loop takes one at a time, so its lines run twice: once with method set to card, then once with cash.',
    },
    'globs-and-ranges': {
      camera: { position: [0, 4.5, 8.5], target: [0, 0.6, 0.6] },
      highlight: ['files', 'numbers'],
      keyTerm: 'Glob and range',
      description:
        'Six teal blocks, the till exports from till/*.csv, queue on the belt in alphabetical order. In front, three yellow blocks are the range {1..3}: another list a for loop can go through.',
    },
    'while-and-until': {
      camera: { position: [-1, 4, 7.5], target: [-0.6, 0.6, 0] },
      highlight: ['test'],
      keyTerm: 'while and until',
      description:
        'A yellow gate stands before the loop: the test a while loop checks before every turn. Only one cup is left beside it. One more turn takes it to below zero, the test fails, and the loop stops.',
    },
    'the-cat-trap': {
      camera: { position: [0, 4.5, 8.5], target: [0, 0.6, 0] },
      highlight: ['pieces'],
      keyTerm: 'Word splitting',
      description:
        'The stock list goes in through $(cat …) and comes out as 24 small pink pieces instead of 8 lines. The three glowing pieces were one line, “oat milk (l),3,6”, chopped at its spaces.',
    },
    'while-read': {
      camera: { position: [0, 4.5, 8.5], target: [0, 0.6, 0] },
      highlight: ['lines', 'fields'],
      keyTerm: 'while IFS= read -r',
      description:
        'Now the 8 lines travel whole, as long teal slabs. The glowing one, oat milk, is split only at its commas into three fields: the item, how many are on hand, and the minimum.',
    },
    'break-and-continue': {
      camera: { position: [0, 4.5, 8.5], target: [0, 0.6, 0] },
      highlight: ['skip', 'stop'],
      keyTerm: 'continue and break',
      description:
        'The comment and header slabs are faded: continue skipped them. Looking for scones, the loop checks each line, and a pink wall right after scones is break, stopping the loop before paper cups.',
    },
  },
  hotspots: [
    {
      id: 'loop',
      label: 'The loop',
      explanation: 'The lines between do and done. They run once for every item that comes along the belt.',
      position: [0, 1.4, 0],
    },
    {
      id: 'belt',
      label: 'The list',
      explanation:
        'What the loop goes through: words, files from a glob, a range of numbers, or the lines of a file read with while read.',
      position: [-3, 0.4, 0],
    },
    {
      id: 'stock',
      label: 'stock/levels.csv',
      explanation:
        'Eight lines: a comment, a header and six items. Some item names have spaces, such as oat milk (l), which is why the file must be read line by line, not word by word.',
      position: [3, 0.4, 0],
    },
  ],
});
