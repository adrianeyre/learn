import { defineSceneMeta } from '../../lib/scene/types';

/**
 * The Command Line · Searching — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and the
 * static fallback picture. Folders are platforms with files on them; an open file floats as a column of lines.
 */
export default defineSceneMeta({
  title: 'The café’s folders as platforms of files, searched inside with grep and for files with find',
  fallback: {
    image: '/scenes/command-line-searching.svg',
    alt: 'Two halves. On the left, "grep: inside files": a till log is opened up into a column of lines, most of them grey, with the ERROR line in pink and the WARN line in yellow picked out. On the right, "find: the files themselves": four folders, menus, logs, orders and scripts, drawn as platforms with small file blocks on them. The big card reader log is lifted and outlined, labelled -size +100k, and one orders file is lifted with a pink mark, labelled order 1300, found by find and grep together.',
  },
  initial: {
    camera: { position: [0, 8, 10], target: [0, 0.3, 0] },
    description:
      'Four teal platforms, the café’s folders, stand in a row: menus, logs, orders and scripts. Each holds small slabs, the files inside it.',
  },
  steps: {
    'grep-basics': {
      camera: { position: [-1.5, 5, 7], target: [-1.5, 1, 0] },
      highlight: ['error-line'],
      keyTerm: 'grep',
      description:
        'Today’s till log lifts off the logs platform and opens into a column of grey lines. One line turns pink: the ERROR line, the only one grep prints.',
    },
    'grep-options': {
      camera: { position: [-1.5, 5, 7], target: [-1.5, 1, 0] },
      highlight: ['error-line', 'warn-line'],
      keyTerm: 'grep -v',
      description:
        'The grey INFO lines sink away. Only the pink ERROR line and the yellow WARN line are left: what grep -v INFO prints.',
    },
    'grep-folders': {
      camera: { position: [-1.5, 6, 7], target: [-1.5, 0.3, 0] },
      highlight: ['matching-files'],
      keyTerm: 'grep -r',
      description:
        'grep searches every file on the logs platform at once. Four of the log files glow pink: the ones with an ERROR line in them, which grep -rl lists.',
    },
    patterns: {
      camera: { position: [1.5, 5, 7], target: [1.5, 1, 0] },
      highlight: ['pattern-lines'],
      keyTerm: 'Regular expression',
      description:
        'An orders file on the orders platform opens into a column of lines. Three lines turn pink: the ones whose start matches the pattern ^1[0-9]:, orders from ten o’clock onwards.',
    },
    'either-or': {
      camera: { position: [-1.5, 5, 7], target: [-1.5, 1, 0] },
      highlight: ['error-line', 'warn-line'],
      keyTerm: 'grep -E',
      description:
        'Back on the till log, the pink ERROR line and the yellow WARN line both glow among the grey lines: grep -E "ERROR|WARN" matches one or the other.',
    },
    'find-name-type': {
      camera: { position: [0, 8, 9], target: [0, 0.3, 0] },
      highlight: ['log-files'],
      keyTerm: 'find -name',
      description:
        'The camera pulls back to show every folder. All eight files on the logs platform lift up: they are the ones whose names end in .log.',
    },
    'find-size-age': {
      camera: { position: [-2, 7, 8], target: [-2, 0.3, 0] },
      highlight: ['big-file', 'touched-file'],
      keyTerm: 'find -size, -mmin',
      description:
        'The big card reader log, much taller than every other file, lifts and glows orange: find -size +100k. On the menus platform, the specials menu glows yellow, because it was just touched: find -mmin -10.',
    },
    'find-and-grep': {
      camera: { position: [2, 7, 8], target: [2, 0.3, 0] },
      highlight: ['order-files', 'order-1300'],
      keyTerm: 'find -exec grep',
      description:
        'Every orders file, this week’s and the archive’s, glows: find picks them all. Then one, Wednesday 7 January, lifts higher with a pink mark on top: grep found order 1300 inside it.',
    },
  },
  hotspots: [
    {
      id: 'logs-folder',
      label: 'logs folder',
      explanation:
        'Eight log files: one per day for the till, plus the big card reader debug log. grep -r logs searches them all.',
      position: [-1.5, 0.6, 1.6],
    },
    {
      id: 'orders-folder',
      label: 'orders folder',
      explanation:
        'One CSV per day this week, and last week in orders/archive. find orders -name "*.csv" finds all fourteen.',
      position: [2.1, 0.6, 1.6],
    },
    {
      id: 'big-file',
      label: 'Big file',
      explanation: 'logs/card-reader-debug.log, 171 kilobytes and 2,500 lines: the only file find . -size +100k finds.',
      position: [-1.5, 1.4, -1.8],
    },
  ],
});
