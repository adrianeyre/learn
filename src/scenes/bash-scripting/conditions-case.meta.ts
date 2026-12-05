import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Bash Scripting · Conditions & `case`: Scene data (no Three.js): per-Step camera and descriptions, Hotspots and
 * the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A café script’s input meeting yellow check gates: if and else split the path, [[ ]] keeps values whole, && and || join gates, elif picks the first gate that passes, and case picks the first matching door',
  fallback: {
    image: '/scenes/bash-scripting-conditions-case.svg',
    alt: 'Four panels. First, "if / else": an orange input block reaches a yellow gate labelled [[ -f $file ]]; a teal path labelled then carries on to the report, and a grey path labelled else ends at a pink block marked exit 1. Second, "[ ] or [[ ]]": the specials board file name passes a grey single-bracket gate split into two pink pieces, and a yellow double-bracket gate in one orange piece. Third, "elif": three gates in a row, -ge 30 busy, -ge 20 steady and else quiet; a day with 38 orders goes through the first and is busy. Fourth, "case": a row of violet doors labelled latte, flat white, scone* and tea, with a pink catch-all door labelled * at the end; the word scones goes through the scone* door.',
  },
  initial: {
    camera: { position: [0, 4.5, 9.5], target: [0, 1, 0] },
    description:
      'An orange block on the left is the input to a café script: a day, or an item a customer asked for. Until now, every input goes the same way, whatever it is.',
  },
  steps: {
    'if-then-else': {
      camera: { position: [0, 4.5, 8.5], target: [0, 0.8, 0] },
      highlight: ['gate', 'stop'],
      keyTerm: 'if … then … else … fi',
      description:
        'A yellow gate, the if, stands in the input’s way. If the check passes, the teal path behind it carries on to the report. If it fails, the grey else path ends at a pink block: the script prints a message and stops with exit 1.',
    },
    'double-bracket-tests': {
      camera: { position: [-0.5, 3.5, 6.5], target: [-1, 1.2, 0] },
      highlight: ['tests'],
      keyTerm: '[[ ]] tests',
      description:
        'Three small blocks sit on top of the gate: the three kinds of [[ ]] test. Teal tests files (-f, -d), violet tests text (==, -z, -n) and orange tests numbers (-eq, -lt, -ge).',
    },
    'safer-than-single-brackets': {
      camera: { position: [0, 4.5, 8.5], target: [0, 0.8, 0] },
      highlight: ['split', 'whole'],
      keyTerm: '[[ ]] is safer',
      description:
        'Two gates side by side. At the grey single-bracket gate at the back, the file name “specials board.txt” arrives split into two pink pieces at its space, and the gate jams. At the yellow double-bracket gate at the front, it arrives in one orange piece and goes through.',
    },
    'and-or': {
      camera: { position: [0, 5, 8.5], target: [0, 0.8, 0] },
      highlight: ['and', 'or'],
      keyTerm: '&& and ||',
      description:
        'At the back, two gates stand one after the other: with &&, the input must pass both. At the front, two gates stand side by side: with ||, passing either one is enough.',
    },
    'elif-and-else': {
      camera: { position: [0, 4.5, 9], target: [0, 0.8, 0] },
      highlight: ['first-match'],
      keyTerm: 'elif',
      description:
        'Three gates in a row: -ge 30 for busy, -ge 20 for steady, and else for quiet. A day with 38 orders passes the first gate, which glows, and goes straight out to busy. Bash never tries the other two.',
    },
    'case-patterns': {
      camera: { position: [0, 4.5, 9], target: [0, 0.8, 0] },
      highlight: ['match', 'catch-all'],
      keyTerm: 'case … esac',
      description:
        'A row of violet doors, one for each pattern in price.sh, with a pink catch-all door, *, at the end. The item scones is tried at each door from the left and goes through the first that matches, scone*.',
    },
  },
  hotspots: [
    {
      id: 'input',
      label: 'The input',
      explanation:
        'What the script is deciding about: the day passed to the sales report, or the item passed to price.sh or stock-check.sh.',
      position: [-4, 0.6, 0],
    },
    {
      id: 'gate',
      label: 'A check',
      explanation:
        'An if runs the lines after then when its check finishes with exit code 0. [[ ]] is the check you will use most.',
      position: [-1.5, 1.4, 0],
    },
    {
      id: 'stop',
      label: 'exit 1',
      explanation:
        'When a check fails and the script can’t carry on, it prints a message to stderr and stops with a non-zero exit code.',
      position: [1.5, 0.4, 1],
    },
  ],
});
