import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Debugging & Troubleshooting · Bugs That Hide — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. Two computers stand side by side, a laptop in London and a server in UTC, running the
 * same code (violet) and the same test. Lifting each computer reveals its environment underneath, where only the
 * time zone differs. Later shots add a float's missing penny and a shared list of notes that leaks between tests.
 */
export default defineSceneMeta({
  title:
    'The same code and test on two computers: a laptop in London passes and a server in UTC fails, until the environment underneath each one shows the time zone is the difference',
  fallback: {
    image: '/scenes/debugging-and-troubleshooting-bugs-that-hide.svg',
    alt: 'Two computers side by side, each a stack of blocks. On the left, "laptop in London": a violet block, "the same code: lesson-8-start", topped by a teal block, "tests: 26 passed". On the right, "server in UTC": the same violet block, topped by a pink block, "tests: 2 failed". Under each computer is its environment, three blocks: Python 3.15.2 and pytest 9.2.0, which match on both, and the time zone, an orange block reading "TZ=Europe/London" on the left and a grey block reading "TZ=UTC" on the right. The two time-zone blocks are outlined and joined by a line labelled "the only difference". Below, order 1008 at 14:30 UTC becomes 15:30 on the laptop (happy hour) and 14:30 on the server (no happy hour). A caption reads: same code, different answers: find the hidden input.',
  },
  initial: {
    camera: { position: [0, 5, 11], target: [0, 1, 0] },
    description:
      'Two computers side by side: a laptop in London on the left, a build server in UTC on the right. Each has the same violet block of code.',
  },
  steps: {
    'bugs-that-hide': {
      camera: { position: [0, 4.5, 10], target: [0, 1.2, 0] },
      highlight: ['results'],
      keyTerm: 'Hidden input',
      description:
        'The same test runs on both. On the laptop it passes and turns teal; on the server it fails and turns pink. Same code, different answers: something else must be different.',
    },
    'works-on-my-machine': {
      camera: { position: [0, 3, 10], target: [0, 0.4, 0] },
      highlight: ['environment'],
      keyTerm: 'Environment',
      description:
        "Each computer lifts to show its environment underneath: Python's version and the installed packages match, but the time-zone blocks don't. One is London, the other UTC.",
    },
    'time-zones': {
      camera: { position: [0, 2.5, 7], target: [0, 0.4, 0] },
      highlight: ['zones'],
      keyTerm: 'Time zone',
      description:
        'The time-zone blocks glow. Order 1008 at 14:30 UTC is 15:30 on the laptop, inside happy hour, and 14:30 on the server, outside it, because the code asked the computer which zone to use.',
    },
    'control-time': {
      camera: { position: [0, 4.5, 10], target: [0, 1.2, 0] },
      highlight: ['clock'],
      keyTerm: 'Control time',
      description:
        "A yellow clock block slots into the code on both computers: the café's own time zone, passed in. Now the code no longer reads the computer's zone, and both tests pass.",
    },
    'floating-point': {
      camera: { position: [0, 3, 7], target: [0, 0.6, 2] },
      highlight: ['penny'],
      keyTerm: 'Floating point',
      description:
        'In front of the computers, a row of 100 pennies of discount, where there should be 99: 330 times 0.7 came out a hair under 231, and int() chopped it to 230. One penny too many is outlined.',
    },
    'order-and-shared-state': {
      camera: { position: [0, 4, 8], target: [0, 1.4, 0] },
      highlight: ['notes'],
      keyTerm: 'Shared state',
      description:
        'A shared list of notes sits between the two tests. The happy-hour test drops a note into it, and the next test picks it up: run them the other way round and the second one fails.',
    },
    'make-it-deterministic': {
      camera: { position: [0, 4, 11], target: [0, 0.8, 0] },
      highlight: ['results'],
      keyTerm: 'Deterministic',
      description:
        'With the café time passed in, money in whole pence and a new list for every receipt, both computers turn teal, whatever their time zone and whatever order the tests run in.',
    },
  },
  hotspots: [],
});
