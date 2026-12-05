import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Debugging & Troubleshooting · Debugging Code You Didn't Write — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. The café's unfamiliar codebase is a row of grey module blocks. A
 * path lights up from the entry point, __main__.py, to report.py and its top_sellers function; the tests stand in
 * front of the modules with one gap, the library and the history appear behind, and a rubber duck listens on the desk.
 */
export default defineSceneMeta({
  title:
    "An unfamiliar codebase mapped from its entry point: a path from __main__.py to report.py's top_sellers, the tests in front with a gap where top_sellers' test should be, the library and Git history behind, and a rubber duck listening on the desk",
  fallback: {
    image: '/scenes/debugging-and-troubleshooting-debugging-code-you-didnt-write.svg',
    alt: 'A map of the café\'s code. On the left, a violet block labelled "__main__.py, the entry point: main, day". Arrows lead from it along a highlighted path to a block labelled "report.py: daily_report", and up to a small pink block, "top_sellers: sorted smallest first". Grey blocks for orders.py, menu.py, till.py, receipts.py, loyalty.py and stock.py sit off the path, shaded "ruled out". In front of each module is a teal test block; in front of report.py the test for top_sellers is a dashed empty gap labelled "no test". Behind report.py are a stack of thin orange slabs labelled "history: git log -p, git blame" and a block labelled "library: collections, Counter.most_common". On the desk at the right sits a yellow rubber duck with a speech bubble: "…sorted puts the smallest first. Oh." A note beside it lists a request for help: expected, what happened, what I tried, minimal repro.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
    description:
      "A desk with the café's code on it: a row of grey blocks, one for each file, that you've never seen before.",
  },
  steps: {
    'start-from-what-it-does': {
      camera: { position: [0, 6, 10], target: [0, 0.6, 0] },
      highlight: ['modules'],
      keyTerm: 'Start from the outside',
      description:
        "Seven grey modules and one violet entry point. Rather than reading them all, start from what the program does: the day report's top sellers are wrong.",
    },
    'entry-point': {
      camera: { position: [-2.5, 5, 8], target: [-1, 0.6, 0] },
      highlight: ['entry', 'path'],
      keyTerm: 'Entry point',
      description:
        'The violet block on the left is __main__.py, where python -m cafe starts. A path of arrows lights up from it to report.py: main calls day, which calls daily_report.',
    },
    search: {
      camera: { position: [1.5, 4, 6], target: [1.5, 1, 0] },
      highlight: ['report', 'top-sellers'],
      keyTerm: 'Search',
      description:
        'A search for the words "Top sellers" lands straight on report.py, and the small pink block on top of it is top_sellers, the function that builds the line.',
    },
    'read-the-tests': {
      camera: { position: [0, 4, 8], target: [0, 0.4, 1.4] },
      highlight: ['tests'],
      keyTerm: 'Tests',
      description:
        "Teal test blocks stand in front of each module. In front of report.py there's a gap: nothing tests top_sellers, which is how the bug got through.",
    },
    'ask-python': {
      camera: { position: [3, 5, 6], target: [2.5, 0.8, -1.6] },
      highlight: ['library'],
      keyTerm: 'Library source',
      description:
        "Behind the café's code is the library it uses: Python's collections, where Counter.most_common sorts with reverse=True to put the biggest first.",
    },
    'rubber-duck': {
      camera: { position: [4, 3, 6], target: [3.2, 0.5, 1.6] },
      highlight: ['duck', 'top-sellers'],
      keyTerm: 'Rubber duck',
      description:
        'A yellow rubber duck sits on the desk and listens while top_sellers is explained line by line, until the words "biggest first" don\'t match what sorted does.',
    },
    'ask-the-history': {
      camera: { position: [1, 5, -6], target: [1.5, 0.8, -1] },
      highlight: ['history'],
      keyTerm: 'History',
      description:
        'A stack of thin orange slabs rises behind report.py, one for each commit that changed it. git log -p reads them, git blame names the one behind each line.',
    },
    'ask-for-help': {
      camera: { position: [2, 5, 8], target: [2, 0.5, 0.8] },
      highlight: ['note', 'new-test', 'top-sellers'],
      keyTerm: 'Request for help',
      description:
        'A note beside the duck holds the request for help: expected, what happened, what I tried and a minimal repro. The fix turns top_sellers teal, and a new test fills the gap.',
    },
  },
  hotspots: [],
});
