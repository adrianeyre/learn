import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Observability · Logs That Help — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    'A wall of untidy free-text log lines turning into neat rows of structured JSON fields, coloured by log level, then filtered so only the error lines stay in front',
  fallback: {
    image: '/scenes/observability-logs-that-help.svg',
    alt: 'Three panels. First, "Free text: a ragged wall of sentences": grey log lines of different lengths and starting points, such as "kitchen: making latte", "kitchen: something went wrong", "kitchen: done" and "orders: got order" with the card number "4242 4242 4242 4242" circled, under the caption "Which order? Why? And a card number, circled, for anyone to read." Second, "Structured JSON: the same columns on every line": four neat rows with the same columns, time, level, service, message and fields; the level cells say INFO in teal, WARNING in yellow and ERROR in pink. Below, a pink box shows the error row\'s extra fields, "error: KeyError: \'blueberry muffin\'" and "where: cafe/kitchen.py:48", and an arrow leads down to a box labelled "never log" holding the card number, crossed out. Third, "Filtered: only the errors in front": two pink rows, "ERROR ticket failed order_id 9" and "ERROR ticket failed order_id 17", stand out in front of faded grey rows, above the command grep \'"level": "ERROR"\' telemetry/*.log.',
  },
  initial: {
    camera: { position: [0, 3.2, 10], target: [0, 1.8, 0] },
    description: "A wall of the café's log lines, stacked one above the other.",
  },
  steps: {
    'a-wall-of-text': {
      camera: { position: [0, 3.2, 10], target: [0, 1.8, 0] },
      highlight: ['card'],
      keyTerm: 'Free-text logs',
      description:
        'A wall of free-text log lines, each a grey slab of a different length and starting in a different place, like sentences. Some of the Orders lines end in an orange chunk: the card number, printed with the order.',
    },
    'one-json-object-per-line': {
      camera: { position: [0, 3.2, 10], target: [0, 1.8, 0] },
      highlight: ['first-columns'],
      keyTerm: 'Structured logs',
      description:
        'The same lines, now structured: every row is split into the same columns, in the same order. The first four, time, level, service and message, line up down the wall, so a program can read any field of any line.',
    },
    'levels-and-fields': {
      camera: { position: [0, 3.2, 10], target: [0, 1.8, 0] },
      highlight: ['levels', 'extra'],
      keyTerm: 'Levels and extra fields',
      description:
        'The level cells are coloured by how serious each line is: teal for INFO, yellow for WARNING, pink for ERROR. After the message, violet extra fields such as order_id and item are added to each row.',
    },
    'log-the-exception': {
      camera: { position: [2, 3.2, 8.5], target: [1.5, 1.8, 0] },
      highlight: ['exception'],
      keyTerm: 'logger.exception',
      description:
        'The two error rows grow two more pink cells at the end: the error itself, KeyError for the blueberry muffin, and where it happened, line 48 of the Kitchen code.',
    },
    'what-never-to-log': {
      camera: { position: [-2, 3, 9], target: [-2.5, 1.2, 0] },
      highlight: ['card'],
      keyTerm: 'Never log secrets',
      description:
        'The orange card number chunks have dropped out of the log lines into a pile on the floor, to the left of the wall. Secrets and personal data never reach the logs.',
    },
    'filter-the-logs': {
      camera: { position: [0, 3.2, 9], target: [0, 1.8, 0] },
      highlight: ['errors'],
      keyTerm: 'Filter',
      description:
        'A filter for level ERROR: the error rows slide forward, glowing, and every other row sinks back into the wall. Only the lines that matter are left in front.',
    },
  },
  hotspots: [],
});
