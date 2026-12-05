import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Money & Metrics for Managers · Reading a Profit and Loss — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: "The café's profit and loss as a waterfall, with last year and profit against cash",
  fallback: {
    image: '/scenes/money-and-metrics-for-managers-reading-a-profit-and-loss.svg',
    alt: "The café's profit and loss for last quarter drawn as a waterfall of bars, left to right. A tall teal bar for sales of £120,000, an orange block falling away for cost of sales of £36,000, a teal bar for gross profit of £84,000, then four orange blocks stepping down for staff (£48,000), rent (£15,000), energy (£6,000) and other costs (£9,000), and a very short teal bar for operating profit of £6,000. Faint purple outlines show the same quarter last year, when operating profit was £11,000. On the right, at a bigger scale, profit is set against cash: £6,000 of profit, less £2,700 of insurance paid early and £4,300 of loan repayments, both in pink, leaves the bank balance £1,000 lower, in yellow.",
  },
  initial: {
    camera: { position: [0.8, 3, 13], target: [0.8, 2, 0] },
    description:
      "An empty floor. The café's profit and loss for last quarter is about to be built, from sales on the left to profit on the right.",
  },
  steps: {
    'what-a-p-and-l-shows': {
      camera: { position: [-2, 2.8, 10], target: [-2, 2, 0] },
      highlight: ['sales', 'operating-profit'],
      keyTerm: 'Profit and loss',
      description:
        'Two teal bars rise. On the left, a tall one for sales: £120,000 over the quarter. On the right, a very short one for operating profit: £6,000. A P&L reads from the first to the second, taking away costs in between.',
    },
    'sales-and-gross-profit': {
      camera: { position: [-3.5, 2.8, 8], target: [-4.5, 2.2, 0] },
      highlight: ['cost-of-sales', 'gross-profit'],
      keyTerm: 'Gross profit',
      description:
        'An orange block falls away from the top of sales: £36,000 of cost of sales for beans, milk, food and cups. Next to it, a teal bar shows what is left, gross profit of £84,000. That is 70p in every £1 of sales.',
    },
    'overheads-and-operating-profit': {
      camera: { position: [-1.5, 2.6, 9], target: [-1.5, 1.6, 0] },
      highlight: ['overheads', 'operating-profit'],
      keyTerm: 'Operating profit',
      description:
        'Four orange blocks step down from gross profit: staff £48,000, rent £15,000, energy £6,000 and other costs £9,000. What is left at the end is the short teal bar for operating profit, £6,000, about 5p in every £1 of sales.',
    },
    'comparing-with-last-year': {
      camera: { position: [-0.5, 3.4, 10], target: [-2, 1.8, -0.4] },
      highlight: ['last-year', 'movers'],
      keyTerm: 'Comparison',
      description:
        'See-through purple bars rise just behind, for the same quarter last year. Sales and every cost are a little taller this year, but the operating profit bar is shorter: £6,000 against £11,000. Cost of sales and staff, the lines that moved most, glow.',
    },
    'profit-is-not-cash': {
      camera: { position: [5.6, 2.8, 8], target: [5.6, 2, 0] },
      highlight: ['profit', 'cash-out', 'bank'],
      keyTerm: 'Profit is not cash',
      description:
        "On the right, at a much bigger scale, a teal bar for the £6,000 of profit stands on a grey line marking where the bank balance started. Two pink blocks step down from it: £2,700 of insurance paid early and £4,300 of loan repayments, neither counted as this quarter's cost. They take it below the line: a yellow block shows the bank balance £1,000 lower.",
    },
    'asking-good-questions': {
      camera: { position: [0.8, 3.2, 13], target: [0.8, 2, 0] },
      highlight: ['movers', 'cash-out'],
      keyTerm: 'Good questions',
      description:
        'The whole picture is in view: this year, last year, and profit against cash. The lines worth asking about glow: cost of sales, staff and operating profit, which moved most, and the payments that are not on the P&L at all.',
    },
  },
  hotspots: [],
});
