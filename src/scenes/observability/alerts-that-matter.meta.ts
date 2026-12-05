import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Observability · Alerts That Matter — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café's 20 orders as columns as tall as each order took, with a 500 ms line across them, an error budget bar that drains as two orders fail, and an alarm that fires on what customers feel",
  fallback: {
    image: '/scenes/observability-alerts-that-matter.svg',
    alt: 'Three panels. First, "20 orders": twenty columns, each as tall as that order took, all below a dashed line marked "500 ms"; columns 9 and 17 are short and pink, marked "502 failed". Under it: "Ready within 500 ms: 20 of 20, met" and "Placed: 18 of 20, missed (target 99%)". Second, "Error budget": a tall empty bar labelled "1% of orders may fail", with a pink stub at the bottom marked "1000% used"; an arrow says "burn rate 10: ten times faster than allowed". Third, "Alert": a bell, lit, labelled "page on the symptom: orders failing"; below it, greyed out and not lit, "oven busy", "oat milk 300 ms" and "memory 80%", labelled "causes: dashboard, not a page".',
  },
  initial: {
    camera: { position: [0, 6, 13], target: [0, 1, 0] },
    description:
      "Twenty columns in a row, one for each of the café's orders, each as tall as the order took. On the left stands a tall violet bar, the error budget. On the right is the alarm, not lit.",
  },
  steps: {
    'what-customers-feel': {
      camera: { position: [0, 4, 10], target: [0, 1, 0] },
      highlight: ['orders'],
      keyTerm: 'Service level indicator',
      description:
        'The orders glow: they are what customers feel. Did each order work, and was it quick enough? The oven and the oat milk at the back are causes no customer sees.',
    },
    'objectives-and-budgets': {
      camera: { position: [-5, 4, 8], target: [-4, 1.2, 0] },
      highlight: ['budget'],
      keyTerm: 'Error budget',
      description:
        'The violet bar is the error budget: with a target of 99%, 1 order in 100 may fail. While the bar is full, the team can take risks and ship new features.',
    },
    'write-the-slos': {
      camera: { position: [0, 4, 10], target: [0, 1.5, 0] },
      highlight: ['threshold'],
      keyTerm: 'Service level objective',
      description:
        'A yellow line goes across the columns at 500 ms, one of the histogram’s bucket bounds. The objective is that 95% of orders stay under it.',
    },
    'check-against-the-metrics': {
      camera: { position: [-2, 5, 11], target: [-1.5, 1, 0] },
      highlight: ['failed', 'budget'],
      keyTerm: 'Budget used',
      description:
        'Orders 9 and 17 fail and turn pink. Every column is still under the 500 ms line, so that objective is met. But two failures are ten times what the budget allows, and the budget bar drains away completely.',
    },
    'alert-on-symptoms': {
      camera: { position: [3, 5, 10], target: [3, 1, 0] },
      highlight: ['alarm', 'failed'],
      keyTerm: 'Alert on symptoms',
      description:
        'The alarm on the right lights up orange, because customers’ orders are failing: a symptom. The oven and the oat milk at the back stay grey; they are causes, for a dashboard, not a page.',
    },
    'burn-rate': {
      camera: { position: [-3, 5, 10], target: [-2, 1, 0] },
      highlight: ['budget', 'alarm'],
      keyTerm: 'Burn rate',
      description:
        'A fresh budget, already two-thirds gone early in its window: it is burning ten times faster than allowed. A fast burn pages someone while there is still budget left to save.',
    },
  },
  hotspots: [],
});
