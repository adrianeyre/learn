import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Money & Metrics for Managers · Costs, Margins and Break-Even — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: "A flat white's costs and contribution, and the café's break-even chart",
  fallback: {
    image: '/scenes/money-and-metrics-for-managers-costs-margins-and-break-even.svg',
    alt: "On the left, a £3.40 flat white drawn as a stack: thin orange layers for its variable costs (beans 30p, milk 25p, cup and lid 12p, card fee 6p) and a pink layer for 7p of milk poured away, 80p in all, topped by a tall teal block for its £2.60 contribution. On the right, a break-even chart: a grey line across at £6,000 for the café's fixed costs each week, and ten columns for weekly sales from £1,000 to £10,000, each as tall as its contribution at 70p in every £1. Columns below the line are orange; the ones above it are teal. A pink marker shows break-even at about £8,600 of sales a week, a yellow marker the café's actual £9,200, and a pink strip between them the margin of safety, about £600 a week.",
  },
  initial: {
    camera: { position: [-0.7, 3, 12], target: [-0.7, 1.8, 0] },
    description:
      'An empty floor. On the left, a flat white is about to be split into its costs; on the right, a chart will show how much the café must sell each week to break even.',
  },
  steps: {
    'fixed-and-variable-costs': {
      camera: { position: [-0.7, 3, 12], target: [-0.7, 1.8, 0] },
      highlight: ['fixed', 'variable'],
      keyTerm: 'Fixed and variable costs',
      description:
        "On the left, thin orange layers stack up: a flat white's variable costs, which go up with every cup sold. On the right, a grey shelf appears at the same height whatever the café sells: £6,000 a week of fixed costs, such as rent and the planned rota.",
    },
    'what-each-sale-contributes': {
      camera: { position: [-4.4, 2.4, 6], target: [-5.6, 1.7, 0] },
      highlight: ['contribution'],
      keyTerm: 'Contribution',
      description:
        "A tall teal block rises on top of the flat white's 80p of variable costs, making £3.40 in all. The teal block is the contribution, £2.60, about 76% of the price: what each flat white adds towards the fixed costs.",
    },
    'hidden-costs': {
      camera: { position: [-3, 2, 6], target: [-4, 1, 0] },
      highlight: ['waste', 'overtime'],
      keyTerm: 'Hidden costs',
      description:
        'A thin pink layer in the flat white glows: 7p of milk steamed and poured away, a cost nobody had counted. A pink layer also appears on top of the grey shelf: overtime, hidden inside staff costs, adding to the fixed costs.',
    },
    'the-break-even-point': {
      camera: { position: [1.2, 2.8, 8], target: [0.6, 1.7, 0] },
      highlight: ['columns', 'break-even'],
      keyTerm: 'Break-even point',
      description:
        'Ten columns rise for weekly sales from £1,000 to £10,000. Each is as tall as what those sales contribute, 70p in every £1. Where the columns reach the £6,000 shelf, a pink marker shows break-even: about £8,600 of sales a week. Columns below it are orange; above it, teal.',
    },
    'margin-of-safety': {
      camera: { position: [3.8, 2.4, 5], target: [3.2, 1.6, 0] },
      highlight: ['actual', 'margin'],
      keyTerm: 'Margin of safety',
      description:
        "A yellow post shows the café's actual weekly sales, about £9,200, just to the right of break-even. The pink strip on the floor between them is the margin of safety: only about £600 a week, or 7%.",
    },
    'moving-the-break-even-point': {
      camera: { position: [3.4, 3, 6], target: [2.6, 2, 0] },
      highlight: ['overtime', 'break-even', 'margin'],
      keyTerm: 'Moving break-even',
      description:
        'A pink layer of overtime, £200 a week, sits on the grey shelf, and the break-even marker slides right to about £8,900. The margin of safety strip shrinks to about £300. Cutting overtime or waste would move it back.',
    },
  },
  hotspots: [],
});
