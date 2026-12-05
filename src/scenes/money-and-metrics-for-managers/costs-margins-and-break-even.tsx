import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './costs-margins-and-break-even.meta';

/**
 * Money & Metrics for Managers · Costs, Margins and Break-Even — on the left, a £3.40 flat white as a stack: thin
 * orange slabs for its variable costs (with the milk poured away in pink), topped by a tall teal block for its £2.60
 * contribution. On the right, a break-even chart: a grey shelf for the £6,000 of fixed costs a week, and ten columns
 * for weekly sales of £1,000 to £10,000, each as tall as its contribution (70p in every £1). Columns below the shelf
 * are orange, above it teal. A pink post marks break-even (about £8,600), a yellow post the café's actual £9,200,
 * and a pink strip on the floor between them the margin of safety. Overtime adds a pink layer to the shelf, and the
 * break-even post moves right.
 */

/** Flat white: £1 is one unit of height. */
const CUP_X = -5.6;
const CUP_W = 0.9;
/** Its variable costs, bottom to top, in pence; `waste` is the hidden cost. */
const CUP_COSTS: { id: string; pence: number }[] = [
  { id: 'beans', pence: 30 },
  { id: 'milk', pence: 25 },
  { id: 'waste', pence: 7 },
  { id: 'cup', pence: 12 },
  { id: 'card-fee', pence: 6 },
];
/** Each cost as a slab, stacked from the floor up. */
const SLABS = CUP_COSTS.map((cost, i) => {
  const below = CUP_COSTS.slice(0, i).reduce((sum, c) => sum + c.pence, 0) / 100;
  const height = cost.pence / 100;
  return { ...cost, height, y: below + height / 2 };
});
const VARIABLE = CUP_COSTS.reduce((sum, cost) => sum + cost.pence, 0) / 100;
const CONTRIBUTION = 3.4 - VARIABLE;

/** Break-even chart: £2,000 is one unit of height. */
const CHART_SCALE = 2000;
const MARGIN = 0.7;
const FIXED = 6000;
const OVERTIME = 200;
const ACTUAL = 9200;
const COLUMN_W = 0.5;

/** Where weekly sales of £x sit along the chart: £1,000 on the left, £10,000 on the right. */
const salesX = (sales: number) => -3 + (sales / 1000 - 1) * 0.8;
const contributionHeight = (sales: number) => (sales * MARGIN) / CHART_SCALE;
const SALES_STEPS = [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000];

/** Steps, in order, so later Steps keep what earlier ones added. */
const ORDER = [
  'fixed-and-variable-costs',
  'what-each-sale-contributes',
  'hidden-costs',
  'the-break-even-point',
  'margin-of-safety',
  'moving-the-break-even-point',
];
const reached = (stepId: string | null, step: string) =>
  stepId !== null && ORDER.indexOf(stepId) >= ORDER.indexOf(step);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const costs = reached(stepId, 'fixed-and-variable-costs');
  const contribution = reached(stepId, 'what-each-sale-contributes');
  const columns = reached(stepId, 'the-break-even-point');
  const safety = reached(stepId, 'margin-of-safety');
  const overtime = stepId === 'hidden-costs' || stepId === 'moving-the-break-even-point';
  const moved = stepId === 'moving-the-break-even-point';

  const fixed = moved ? FIXED + OVERTIME : FIXED;
  const breakEven = fixed / MARGIN;
  const shelfY = FIXED / CHART_SCALE;
  const overtimeH = OVERTIME / CHART_SCALE;
  const breakEvenX = salesX(breakEven);
  const actualX = salesX(ACTUAL);
  const breakEvenTop = fixed / CHART_SCALE;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The flat white: variable costs, bottom to top */}
      {SLABS.map((slab) => (
        <Block
          key={slab.id}
          position={[CUP_X, costs ? slab.y : -0.2, 0]}
          size={[CUP_W, slab.height, CUP_W]}
          color={slab.id === 'waste' ? palette.pink : palette.orange}
          highlighted={costs && (highlight.has('variable') || (slab.id === 'waste' && highlight.has('waste')))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Its contribution: what's left of £3.40 after the 80p of variable costs */}
      <Block
        position={[CUP_X, contribution ? VARIABLE + CONTRIBUTION / 2 : -CONTRIBUTION / 2 - 0.1, 0]}
        size={[CUP_W, CONTRIBUTION, CUP_W]}
        color={palette.teal}
        highlighted={contribution && highlight.has('contribution')}
        reducedMotion={reducedMotion}
      />

      {/* The fixed costs for a week, as a shelf across the chart */}
      <Block
        position={[0.6, costs ? shelfY : -0.2, 0]}
        size={[8.2, 0.06, 0.9]}
        color={palette.slate}
        highlighted={costs && highlight.has('fixed')}
        reducedMotion={reducedMotion}
      />

      {/* Overtime: an extra layer on the fixed costs */}
      <Block
        position={[0.6, overtime ? shelfY + 0.03 + overtimeH / 2 : -0.2, 0]}
        size={[8.2, overtimeH, 0.9]}
        color={palette.pink}
        highlighted={overtime && highlight.has('overtime')}
        reducedMotion={reducedMotion}
      />

      {/* Weekly sales from £1,000 to £10,000: each column is as tall as what those sales contribute */}
      {SALES_STEPS.map((sales) => {
        const height = contributionHeight(sales);
        return (
          <Block
            key={`sales-${sales}`}
            position={[salesX(sales), columns ? height / 2 : -height / 2 - 0.1, 0]}
            size={[COLUMN_W, height, COLUMN_W]}
            color={sales < breakEven ? palette.orange : palette.teal}
            highlighted={columns && highlight.has('columns')}
            reducedMotion={reducedMotion}
            opacity={0.85}
          />
        );
      })}

      {/* Break-even: where contribution meets the fixed costs */}
      <Block
        position={[breakEvenX, columns ? breakEvenTop / 2 : -breakEvenTop / 2 - 0.1, 0.5]}
        size={[0.08, breakEvenTop, 0.08]}
        color={palette.pink}
        highlighted={columns && highlight.has('break-even')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[breakEvenX, columns ? breakEvenTop : -0.3, 0.5]}
        size={[0.26, 0.26, 0.26]}
        color={palette.pink}
        highlighted={columns && highlight.has('break-even')}
        reducedMotion={reducedMotion}
      />

      {/* The café's actual weekly sales */}
      <Block
        position={[actualX, safety ? contributionHeight(ACTUAL) / 2 : -2, 0.5]}
        size={[0.1, contributionHeight(ACTUAL), 0.1]}
        color={palette.yellow}
        highlighted={safety && highlight.has('actual')}
        reducedMotion={reducedMotion}
      />

      {/* The margin of safety: the gap between break-even and actual sales */}
      <Block
        position={[(breakEvenX + actualX) / 2, safety ? 0.03 : -0.2, 0.5]}
        size={[actualX - breakEvenX, 0.06, 0.5]}
        color={palette.pink}
        highlighted={safety && highlight.has('margin')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
