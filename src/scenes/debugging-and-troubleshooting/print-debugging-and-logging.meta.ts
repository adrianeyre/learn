import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Debugging & Troubleshooting · Print Debugging & Logging — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. The till's bill is a pipeline of four stages in a row (subtotal,
 * meal deal, happy hour, voucher) ending in the total. Lamps above the stages light up as their values are printed
 * or logged: the meal deal's lamp shows the wrong value, the voucher's is a knock-on victim, and after the fix the
 * lamps stay in place, dark until --debug switches them on.
 */
export default defineSceneMeta({
  title:
    "The café's bill as a pipeline of four stages, subtotal, meal deal, happy hour and voucher, with lamps above each stage lighting up as their values are printed and then logged",
  fallback: {
    image: '/scenes/debugging-and-troubleshooting-print-debugging-and-logging.svg',
    alt: 'Order 1004 flows left to right through four boxes: Subtotal 1230 (expected 1230), Meal deal 100 (expected 50, marked in pink as the first wrong value), Happy hour 0 (expected 0) and Voucher 113 (expected 118, marked in orange as a knock-on victim), ending in Total £10.17 where £10.62 was expected. Above them, log lines appear beside each stage: "DEBUG cafe.till: meal deal: coffees=3 pastries=1 pairs=1" and "DEBUG cafe.till: order 1004: subtotal=1230 meal_deal=50 happy_hour=0 voucher=118 total=1062". Underneath, a ladder of logging levels, DEBUG, INFO, WARNING, ERROR and CRITICAL, with a line at WARNING labelled "shown without --debug", and a note: print to find it, log to keep it, switched off.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.8, 0] },
    description:
      "Four boxes stand in a row, the stages of the café's bill: subtotal, meal deal, happy hour and voucher. Order 1004 flows through them to a total on the right.",
  },
  steps: {
    'the-wrong-bill': {
      camera: { position: [3, 5, 8], target: [2.5, 0.6, 0] },
      highlight: ['total'],
      keyTerm: 'Pipeline',
      description:
        'The total at the end of the pipeline glows pink: £10.17, 45p too cheap. From here you can see the answer is wrong, but not which stage made it wrong.',
    },
    'print-it-well': {
      camera: { position: [0, 5, 8], target: [0, 1.2, 0] },
      highlight: ['print-lamp'],
      keyTerm: 'f-string = debugging',
      description:
        'One lamp appears above the end of the pipeline: a print that labels every value it shows, so before=1230 can never be mistaken for anything else.',
    },
    'print-the-pipeline': {
      camera: { position: [-1, 5, 7], target: [-0.8, 1, 0] },
      highlight: ['meal-deal', 'voucher'],
      keyTerm: 'First wrong value',
      description:
        "Lamps light above every stage. The subtotal matches what was worked out by hand, the meal deal glows pink with 100 instead of 50, and the voucher glows orange: it's wrong only because it was handed a wrong number.",
    },
    'trouble-with-print': {
      camera: { position: [4, 5, 7], target: [3.5, 0.8, 0] },
      highlight: ['receipt'],
      keyTerm: 'stdout and stderr',
      description:
        'The printed values spill onto the receipt beside the pipeline, mixed in with the real output. They can only be removed by editing the code.',
    },
    'logging-levels': {
      camera: { position: [-4, 5, 7], target: [-3.5, 1, 1.5] },
      highlight: ['levels'],
      keyTerm: 'Logging levels',
      description:
        'A ladder of five steps rises beside the pipeline: DEBUG, INFO, WARNING, ERROR and CRITICAL. Only messages at or above the chosen step are shown, and the default is WARNING.',
    },
    'keep-the-logging': {
      camera: { position: [0, 6, 9], target: [0, 1, 0] },
      highlight: ['lamps', 'meal-deal'],
      keyTerm: 'Debug logging',
      description:
        'The meal deal is fixed and turns teal, and so do the voucher and the total. The lamps stay above the stages, dark until --debug switches them on, and their light goes to a separate stream from the receipt.',
    },
    'logging-exceptions': {
      camera: { position: [0, 6, 9], target: [0, 1, 0] },
      highlight: ['exception'],
      keyTerm: 'log.exception',
      description:
        'A pink block, an exception, is caught beside the pipeline. Instead of vanishing, it is logged with its whole traceback stacked under it, and the pipeline carries on.',
    },
  },
  hotspots: [],
});
