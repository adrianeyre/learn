import { defineSceneMeta } from '../../lib/scene/types';

/**
 * The Command Line · Text Tools — Scene data (no Three.js): per-Step camera
 * and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Seven text tools in a row, turning a pile of order lines into an answer',
  fallback: {
    image: '/scenes/command-line-text-tools.svg',
    alt: 'A row of seven grey tool stations labelled wc, sort, cut, uniq, tr, sed and awk. On the left, a pile of purple order lines with one pink line, the stray latte. Arrows show the lines flowing through cut, sort, uniq -c and sort -nr, ending as a bar chart with the tallest bar, Latte, first.',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 0.6, 0] },
    description:
      'Seven grey tool stations stand in a row at the back. In front of them lies a pile of purple order lines from the café’s CSV files.',
  },
  steps: {
    'count-with-wc': {
      camera: { position: [-3, 4, 8], target: [-3, 0.8, 0] },
      highlight: ['wc', 'count'],
      keyTerm: 'wc -l',
      description:
        'The wc station glows. Beside the stack of order lines, a yellow bar grows as tall as the stack: one step of height for each line counted.',
    },
    'sort-lines': {
      camera: { position: [0, 4, 9], target: [0, 0.6, 0] },
      highlight: ['sort', 'lines'],
      keyTerm: 'sort -n',
      description:
        'The sort station glows. The order lines line up as a staircase, the smallest on the left and the biggest on the right, like prices sorted with sort -n.',
    },
    'cut-columns': {
      camera: { position: [0, 4.5, 8.5], target: [0, 0.6, 0] },
      highlight: ['cut', 'column'],
      keyTerm: 'cut -d, -f3',
      description:
        'The cut station glows. Each order line is split into seven small pieces, its fields, and only the third piece of every line, the item, is lit orange.',
    },
    'uniq-needs-sort': {
      camera: { position: [0, 4.5, 9], target: [0, 1, 0] },
      highlight: ['uniq', 'groups'],
      keyTerm: 'sort | uniq -c',
      description:
        'The uniq station glows. Matching items, now next to each other after sorting, are squashed into towers. The tallest tower, Latte, stands on the left after sort -nr.',
    },
    'tr-change-characters': {
      camera: { position: [2, 4, 8], target: [1, 0.8, 0] },
      highlight: ['tr', 'stray'],
      keyTerm: 'tr A-Z a-z',
      description:
        'The tr station glows. Beside the Latte tower sits one small pink block, the stray latte typed with a small letter, counted on its own.',
    },
    'sed-substitute': {
      camera: { position: [2, 4, 8], target: [1, 0.8, 0] },
      highlight: ['sed', 'stray'],
      keyTerm: 's/old/new/',
      description:
        'The sed station glows. The pink block turns purple and joins the top of the Latte tower, which is now one block taller: the file is fixed.',
    },
    'awk-columns-and-sums': {
      camera: { position: [3.5, 4, 8], target: [3.5, 1, 0] },
      highlight: ['awk', 'total'],
      keyTerm: 'awk',
      description:
        'The awk station glows. Small teal blocks, one for each order’s value, stack up into a single tall teal column: the day’s total takings.',
    },
    'choose-a-tool': {
      camera: { position: [0, 6, 11], target: [0, 0.6, -1] },
      highlight: ['wc', 'sort', 'cut', 'uniq', 'tr', 'sed', 'awk'],
      keyTerm: 'Pipeline',
      description:
        'Every station glows. A yellow pipe runs along the front of the row, joining the tools together, the way a pipeline joins small commands into one answer.',
    },
  },
  hotspots: [
    {
      id: 'stations',
      label: 'Tool stations',
      explanation:
        'Each grey station is one small tool: wc counts, sort orders, cut keeps a column, uniq counts repeats, tr swaps characters, sed replaces text and awk does columns and sums.',
      position: [0, 1.4, -2.2],
    },
    {
      id: 'order-lines',
      label: 'Order lines',
      explanation:
        'Each purple block is one line of an order CSV: one order, with seven fields separated by commas. The first line of each file is the header.',
      position: [-3, 0.6, 1.2],
    },
    {
      id: 'stray-latte',
      label: 'The stray latte',
      explanation:
        'One order on Sunday says latte with a small l, so it is counted apart from Latte. tr shows the real count, and sed fixes the file.',
      position: [2, 0.6, 1.2],
    },
  ],
});
