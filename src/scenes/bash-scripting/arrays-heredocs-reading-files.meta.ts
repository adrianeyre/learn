import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Bash Scripting · Arrays, Here-docs & Reading Files — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café’s till export read once into a row of numbered boxes, each order split into its parts, counted into named bins, and printed as a report from a here-doc',
  fallback: {
    image: '/scenes/bash-scripting-arrays-heredocs-reading-files.svg',
    alt: 'Three panels. First, "Indexed array": a till export file feeds a row of numbered boxes, 0, 1, 2 and so on to -1, one order in each, labelled mapfile. Second, "Associative array": one order split into five parts by a here-string, with the time faded out, and named bins for Latte, Flat white and Scone holding stacks of 9, 7 and 5 blocks. Third, "Here-doc": a page of report lines, with the day, takings and first and last order times filled in.',
  },
  initial: {
    camera: { position: [0, 4.5, 10], target: [0, 1, 0] },
    description:
      'On the left, a grey slab: Saturday’s till export, one order per line. Everything else is empty for now: a place for an array, a place for counts and a place for the report.',
  },
  steps: {
    'indexed-arrays': {
      camera: { position: [0, 4, 8.5], target: [0, 0.6, 0] },
      highlight: ['slots', 'first', 'last'],
      keyTerm: 'Indexed array',
      description:
        'A row of teal boxes appears in the middle: an indexed array. Each box has a number, starting at 0 on the left. The first box and the last box, index -1, glow.',
    },
    mapfile: {
      camera: { position: [-1.5, 4, 8.5], target: [-1.5, 0.6, 0] },
      highlight: ['export', 'slots'],
      keyTerm: 'mapfile',
      description:
        'Lines slide off the till export, one into each box, from 0 onwards. The header line stays behind, because tail -n +2 skipped it. That is mapfile filling the rows array.',
    },
    'here-strings': {
      camera: { position: [0, 4, 7.5], target: [0, 1.4, 0] },
      highlight: ['parts'],
      keyTerm: 'Here-string',
      description:
        'One order lifts out of its box and splits at its commas into five small blocks: time, item, qty, price and payment. The time block fades, because it was read into _, the throwaway name.',
    },
    'associative-arrays': {
      camera: { position: [1.8, 4.5, 8.5], target: [1.8, 0.8, 0] },
      highlight: ['bins'],
      keyTerm: 'Associative array',
      description:
        'On the right, named bins for Latte, Flat white and Scone. Each order drops one block into the bin for its item, so the stacks grow to 9, 7 and 5. The bins have names, not numbers.',
    },
    'here-docs': {
      camera: { position: [0, 4.5, 9], target: [0, 1.5, -1.6] },
      highlight: ['report'],
      keyTerm: 'Here-doc',
      description:
        'At the back, a tall yellow page appears: the report, written in the script as it will look. Its grey lines are the report’s lines, with the day, the counts and the takings filled in as it prints.',
    },
    'the-new-report': {
      camera: { position: [0, 5, 10.5], target: [0, 1, -0.4] },
      highlight: ['export', 'slots', 'bins', 'report'],
      keyTerm: 'One read, one loop',
      description:
        'Everything together: the export is read once into the row of boxes, one loop counts into the bins, and the here-doc page prints the report. Nothing reads the file a second time.',
    },
  },
  hotspots: [
    {
      id: 'rows',
      label: 'rows',
      explanation:
        'An indexed array filled by mapfile -t rows < <(tail -n +2 -- "$file"): one order per numbered box, from index 0.',
      position: [0, 0.6, 0],
    },
    {
      id: 'by-item',
      label: 'by_item',
      explanation:
        'An associative array made with local -A. Each item name is a key, and its value is how many orders it had.',
      position: [2.6, 1, 0.6],
    },
    {
      id: 'report-page',
      label: 'The here-doc',
      explanation:
        'cat <<EOF_REPORT prints the lines between it and EOF_REPORT, filling in the variables because the delimiter is unquoted.',
      position: [0, 2, -1.6],
    },
  ],
});
