import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Debugging & Troubleshooting · Reading Error Messages & Stack Traces — Scene data (no Three.js): per-Step camera
 * and descriptions, and the static fallback picture. The kiosk order's call stack is a tower of frames: Python's
 * own at the bottom, the café's in violet, Python's library in teal, and the exception in pink on top. A second,
 * shorter tower beside it is the chained OrderError.
 */
export default defineSceneMeta({
  title:
    "A Python traceback as a tower of calls: the café's frames in violet, Python's library frames in teal on top of them, the exception in pink, and the frame that matters highlighted",
  fallback: {
    image: '/scenes/debugging-and-troubleshooting-reading-error-messages-and-stack-traces.svg',
    alt: 'Two towers of blocks, each block one frame of a traceback. The left tower is the original exception, read from the bottom of the printout up: parse_order and parse_time in orders.py in violet (the café\'s code), then _strptime_datetime_datetime and _strptime in _strptime.py in teal (Python\'s library), and on top a pink block, "ValueError: unconverted data remains: .120+00:00". An arrow labelled "the direct cause of" leads to the right tower: <frozen runpy> twice in grey, then __main__.py <module>, main and receipt, orders.py load_orders and parse_order in violet, and on top a pink block, "OrderError: order 1002: can\'t read the time". The parse_time block is outlined and labelled "the last frame in your code: fix here". A caption reads: read from the bottom line up, past the library, to your own code.',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 1.6, 0] },
    description:
      "An empty floor. When the kiosk's order is read, Python builds a tower of calls here, one block for each function that's waiting.",
  },
  steps: {
    'errors-are-clues': {
      camera: { position: [0, 4, 9], target: [0, 1.6, 0] },
      highlight: ['exception'],
      keyTerm: 'Traceback',
      description:
        'A tower of blocks rises, one for each call that was waiting, and a pink block lands on top: the exception. The traceback is a printout of this tower at the moment it broke.',
    },
    'bottom-up': {
      camera: { position: [-1.5, 6, 6], target: [-1.5, 3.4, 0] },
      highlight: ['exception', 'library'],
      keyTerm: 'Bottom up',
      description:
        'The camera starts at the pink block, the last line of the printout, then moves down to the frame just under it: where the exception was raised.',
    },
    frames: {
      camera: { position: [3, 4, 8], target: [1.5, 1.6, 0] },
      highlight: ['cafe-frames', 'runpy'],
      keyTerm: 'Frames',
      description:
        "Each block is a frame: a file, a line and a function that called the one above it. Grey <frozen runpy> blocks at the bottom start the program; violet blocks above them are the café's main, receipt, load_orders and parse_order.",
    },
    'chained-exceptions': {
      camera: { position: [0, 6, 10], target: [0, 2, 0] },
      highlight: ['exception', 'order-error', 'chain'],
      keyTerm: 'Chained exceptions',
      description:
        "Two towers stand side by side. The left one ends in Python's ValueError; an arrow, the direct cause, leads to the right one, which ends in the café's own OrderError naming order 1002.",
    },
    'your-code-or-a-library': {
      camera: { position: [-3.5, 4, 6], target: [-1.5, 1.8, 0] },
      highlight: ['parse-time', 'library'],
      keyTerm: 'Your frame',
      description:
        "The two teal blocks near the top are Python's library, _strptime.py. Just below them, one violet block glows: parse_time in the café's orders.py, the last frame of the café's own code and the place to fix.",
    },
    'common-exceptions': {
      camera: { position: [0, 5, 9], target: [0, 1.6, 0] },
      highlight: ['exception', 'order-error'],
      keyTerm: 'Exception types',
      description:
        'The pink blocks on top of each tower carry the exception type and message: ValueError on one, OrderError on the other. The type is the first clue to the cause.',
    },
    'beyond-the-traceback': {
      camera: { position: [0, 6, 11], target: [0, 1.6, 0] },
      highlight: ['cafe-frames'],
      keyTerm: 'Where it was noticed',
      description:
        "The towers show where Python noticed the problem. The violet blocks are the café's own code, where the bad value came in and where the fix goes.",
    },
  },
  hotspots: [],
});
