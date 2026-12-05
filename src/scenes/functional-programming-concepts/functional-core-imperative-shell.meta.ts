import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Functional Programming Concepts · Functional Core, Imperative Shell — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. A violet core block sits in the middle of a thin slate ring, the
 * shell. At first pink I/O pieces (a file, a printer, a log and a clock) are scattered through the core; they move
 * out to doors in the shell, teal values pass in and out between shell and core, a grid of teal test cubes checks
 * the core, and two small slate posts test the shell.
 */
export default defineSceneMeta({
  title:
    'A pure core of report logic wrapped in a thin shell that reads files, prints, writes the log and reads the clock',
  fallback: {
    image: '/scenes/functional-programming-concepts-functional-core-imperative-shell.svg',
    alt: 'Two panels. First, "Before: I/O all through it": a violet box labelled "report" with five pink pieces inside it, labelled "prices.csv", "sales.csv", "print", "audit.log" and "clock". Second, "After: a pure core in a thin shell": a violet box labelled "functional core" inside a thin grey ring labelled "imperative shell". The pink pieces now sit on the ring: "read files" on the left, "print", "audit.log" and "clock" on the right. Teal arrows go into the core labelled "prices, sales, printed_at" and out of it labelled "report lines, audit lines". Underneath, a grid of small teal squares labelled "26 core tests: values and hypothesis, no mocks" and two small grey squares labelled "4 shell tests: real files".',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
    description: 'An empty floor, ready for the café report.',
  },
  steps: {
    'the-pattern': {
      camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
      highlight: ['core', 'shell'],
      keyTerm: 'Core and shell',
      description:
        'A violet block, the functional core, sits inside a thin grey ring, the imperative shell. The core makes every decision; the shell does all the reading and writing.',
    },
    'find-the-io': {
      camera: { position: [0, 6, 8], target: [0, 0.8, 0] },
      highlight: ['io'],
      keyTerm: 'Hidden I/O',
      description:
        'Pink pieces are scattered right through the core: the price list, the sales files, the printer, the audit log and the clock. The I/O is everywhere.',
    },
    'effects-as-values': {
      camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
      highlight: ['values'],
      keyTerm: 'Effects as values',
      description:
        'Each pink piece is swapped for a teal value: the time comes in as an argument, and the report and audit lines go out as return values.',
    },
    'a-thin-shell': {
      camera: { position: [0, 7.5, 11], target: [0, 0.6, 0] },
      highlight: ['io', 'shell'],
      keyTerm: 'A thin shell',
      description:
        'The pink pieces move out of the core and onto the grey ring: reading files on one side, printing, the log and the clock on the other. The core is all violet now.',
    },
    'test-without-mocks': {
      camera: { position: [2.5, 6, 9], target: [1.5, 0.8, 0] },
      highlight: ['values', 'core'],
      keyTerm: 'No mocks',
      description:
        'A teal value goes into the core and a teal answer comes out. That is the whole test: no fake files and no fake clock.',
    },
    'properties-for-the-core': {
      camera: { position: [0, 7, 10], target: [0, 1, 0] },
      highlight: ['properties'],
      keyTerm: 'Properties',
      description:
        'A grid of small teal cubes appears above the core: a hundred made-up days of sales, each one checked against the same rule.',
    },
    'test-the-shell': {
      camera: { position: [3.5, 6, 9], target: [3, 0.6, 0] },
      highlight: ['shell-tests'],
      keyTerm: 'Testing the shell',
      description:
        'Beside the ring, two small grey posts: a few tests for the shell, with real files in a temporary folder.',
    },
    'beyond-the-cafe': {
      camera: { position: [0, 8, 13], target: [0, 0.6, 0] },
      highlight: ['core', 'shell'],
      keyTerm: 'Beyond the café',
      description:
        'The whole picture: a pure core with many fast tests, wrapped in a thin shell with a few. The same shape fits web apps, command-line tools and games.',
    },
  },
  hotspots: [],
});
