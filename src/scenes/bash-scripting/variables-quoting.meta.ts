import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Bash Scripting · Variables & Quoting: Scene data (no Three.js): per-Step camera and captions, Hotspots and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title:
    'Variables as glass boxes holding values: double quotes let a value in, single quotes keep text as written, an unquoted name with a space splits in two, and $( ), $(( )) and ${ } fill the boxes for the café’s sales report',
  fallback: {
    image: '/scenes/bash-scripting-variables-quoting.svg',
    alt: 'Three panels. First, "Quotes": a glass box labelled day holds the value 2026-12-05; in double quotes the value is filled in, giving Report for 2026-12-05, while in single quotes the text stays Report for $day. Second, "Splitting": the name menus/specials board.txt without quotes breaks into two pink pieces, menus/specials and board.txt, that cat cannot open; inside double quotes it stays one teal piece. Third, "Filling values": $( ) pours a command’s output, 39, into a box called lines; $(( )) turns 13500 pence into 135 pounds and 00 pence; and ${1:-2026-12-05} drops a default date into an empty box.',
  },
  initial: {
    camera: { position: [0, 4.5, 10], target: [0, 1, 0] },
    description:
      'A row of glass boxes stands on the floor. Each is a variable: a name that can hold a value for the café’s sales report.',
  },
  steps: {
    'assign-and-use': {
      camera: { position: [-3, 3.5, 7], target: [-3.2, 0.8, 0] },
      highlight: ['day'],
      keyTerm: 'Variable',
      description:
        'The box on the left is the variable day. day=2026-12-05 puts a teal value inside it, and $day takes the value out wherever it’s used.',
    },
    'single-double-quotes': {
      camera: { position: [-1.5, 3.5, 7], target: [-1.4, 0.8, 0] },
      highlight: ['double', 'single'],
      keyTerm: 'Quotes',
      description:
        'Two wrappers. The clear one is double quotes: the value from day flows into it, so the text reads Report for 2026-12-05. The purple one is single quotes: the yellow $day inside stays exactly as written.',
    },
    'quote-every-expansion': {
      camera: { position: [0.6, 3.5, 7], target: [0.6, 0.6, 0.4] },
      highlight: ['split', 'whole'],
      keyTerm: 'Word splitting',
      description:
        'In front, the unquoted name menus/specials board.txt has split at its space into two pink pieces, and cat can open neither. Behind, inside double quotes, it stays one teal piece: the real file.',
    },
    'command-substitution': {
      camera: { position: [2.4, 3.5, 7], target: [2.4, 0.8, 0] },
      highlight: ['command', 'lines'],
      keyTerm: '$( )',
      description:
        'A grey command block, wc -l, prints its answer. Command substitution catches the output, 39, and drops it into the variable lines instead of onto the screen.',
    },
    arithmetic: {
      camera: { position: [3.8, 3.5, 7], target: [3.8, 0.8, 0] },
      highlight: ['pounds', 'pence'],
      keyTerm: '$(( ))',
      description:
        'A stack of 13,500 pence splits in two: / 100 gives a big orange block, 135 pounds, and % 100 gives the small remainder, 0 pence, which printf shows as 00. Bash sums use whole numbers only.',
    },
    'defaults-and-trimming': {
      camera: { position: [-3, 3.5, 7], target: [-3.2, 0.8, 0] },
      highlight: ['default', 'trim'],
      keyTerm: '${1:-default}',
      description:
        'The day box is empty, so ${1:-2026-12-05} drops an orange default date into it. Beside it, a till file name loses its ending: ${file%.csv} slides the .csv piece off.',
    },
    'report-any-day': {
      camera: { position: [0, 4.5, 10], target: [0, 1, 0] },
      highlight: ['day', 'lines', 'pounds', 'report'],
      keyTerm: 'Report on any day',
      description:
        'Every box is filled: the day from the first argument, the orders, and the takings in pounds and pence. Together they make the four-line report in front, for any day the café was open.',
    },
  },
  hotspots: [
    {
      id: 'variable',
      label: 'A variable',
      explanation: 'day=2026-12-05 stores a value, with no spaces around the =. "$day" uses it, in double quotes.',
      position: [-3.2, 1, 0],
    },
    {
      id: 'splitting',
      label: 'Word splitting',
      explanation:
        'An unquoted expansion is split at spaces into separate words. Double quotes keep menus/specials board.txt as one.',
      position: [0.6, 0.6, 1],
    },
    {
      id: 'arithmetic',
      label: 'Whole-number sums',
      explanation:
        '$(( )) does sums with whole numbers only, so the report works in pence and splits them with / and %.',
      position: [3.8, 1, 0],
    },
  ],
});
