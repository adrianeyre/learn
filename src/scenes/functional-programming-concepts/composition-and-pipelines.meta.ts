import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Functional Programming Concepts · Composition & Pipelines — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. One long grey function gives way to five small blocks that snap
 * together end to end: an orange reading step, three violet pure steps with teal test lights, and an orange printing
 * step, with data going in at the left and the report's lines coming out at the right.
 */
export default defineSceneMeta({
  title: 'Small functions snapping together end to end into one sales-report pipeline',
  fallback: {
    image: '/scenes/functional-programming-concepts-composition-and-pipelines.svg',
    alt: 'Top: a long grey bar labelled "daily_report: 22 lines, five jobs", crossed out. Below, "The report as a pipeline": five blocks joined end to end from left to right. An orange block labelled "load_sales", then three violet blocks labelled "price_all", "summarise" and "format_report", each with a small teal light above it labelled "tested", then an orange block labelled "print". A teal square labelled "path" goes in at the left and a yellow square labelled "lines" comes out at the right. Under the orange blocks: "side effects at the edges"; under the violet blocks: "pure in the middle". At the bottom: "report_lines = compose(summarise, format_report)".',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.5, 0] },
    description: 'An empty floor, ready for the report.',
  },
  steps: {
    'one-long-function': {
      camera: { position: [0, 5, 9], target: [0, 0.5, 0] },
      highlight: ['long'],
      keyTerm: 'One long function',
      description: 'One long grey block across the middle of the floor: daily_report, doing five jobs in 22 lines.',
    },
    'what-composition-means': {
      camera: { position: [0, 6, 10], target: [0, 0.5, 0] },
      highlight: ['pure'],
      keyTerm: 'Composition',
      description:
        'The long block sinks away. Five small blocks rise in its place, spaced apart in a row: orange at each end, three violet ones in the middle.',
    },
    'pipe-and-compose': {
      camera: { position: [0, 5.5, 9], target: [0, 0.5, 0] },
      highlight: ['pure', 'edge'],
      keyTerm: 'pipe',
      description:
        'The five blocks slide together and click end to end into one pipe, in the order they run, from left to right.',
    },
    'small-tested-steps': {
      camera: { position: [0, 5, 7], target: [0, 0.8, 0] },
      highlight: ['tests'],
      keyTerm: 'Small, tested steps',
      description:
        'A small teal light switches on above each of the three violet blocks: each pure step has its own test.',
    },
    'the-report-as-a-pipeline': {
      camera: { position: [0, 6, 10], target: [0, 0.4, 0] },
      highlight: ['data', 'edge'],
      keyTerm: 'Pipeline',
      description:
        'A teal cube waits at the left end of the pipe and a yellow cube at the right: the path goes in, the lines of the report come out. The orange ends do the reading and printing.',
    },
    'readability-trade-offs': {
      camera: { position: [0.5, 4.5, 6.5], target: [0, 0.8, 0] },
      highlight: ['error'],
      keyTerm: 'Trade-offs',
      description:
        'A small pink cube appears above the middle of the pipe: something failed in there, but from the outside you can only tell it was somewhere in the pipe.',
    },
    'pipelines-in-practice': {
      camera: { position: [0, 7, 12], target: [0, 0.5, 0] },
      highlight: ['pure', 'tests'],
      keyTerm: 'In practice',
      description:
        'The pink cube is gone. The whole pipe is in view: short, with named steps, pure in the middle, and a test light over every pure step.',
    },
  },
  hotspots: [],
});
