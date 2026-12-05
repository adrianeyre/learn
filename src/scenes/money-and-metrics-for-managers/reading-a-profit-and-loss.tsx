import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './reading-a-profit-and-loss.meta';

/**
 * Money & Metrics for Managers · Reading a Profit and Loss — the café's P&L for last quarter as a waterfall of
 * blocks, left to right: sales (a tall teal bar), cost of sales falling away (orange) to gross profit (teal), then
 * the overheads falling away (staff, rent, energy, other) to a small operating profit. See-through violet blocks
 * behind show the same quarter last year. On the right, profit is set against cash at a larger scale: the £6,000 of
 * profit, less insurance paid early and loan repayments (pink), leaves the bank balance £1,000 down (yellow).
 */

/** £30,000 of the P&L is one unit of height. */
const PNL_SCALE = 30000;
/** £2,000 of profit and cash is one unit of height: much bigger, so the small sums can be seen. */
const CASH_SCALE = 2000;
const BAR_W = 0.7;
const GAP = 1.15;
const FIRST_X = -6;
const LAST_YEAR_Z = -0.85;

interface Line {
  id: string;
  kind: 'total' | 'cost';
  thisYear: number;
  lastYear: number;
  /** The Step that first shows this line. */
  step: string;
  /** Highlight ids that make this line glow. */
  glow: string[];
}

/** The P&L, top to bottom, as it runs left to right. */
const LINES: Line[] = [
  { id: 'sales', kind: 'total', thisYear: 120000, lastYear: 114000, step: 'what-a-p-and-l-shows', glow: ['sales'] },
  {
    id: 'cost-of-sales',
    kind: 'cost',
    thisYear: 36000,
    lastYear: 33000,
    step: 'sales-and-gross-profit',
    glow: ['cost-of-sales', 'movers'],
  },
  {
    id: 'gross-profit',
    kind: 'total',
    thisYear: 84000,
    lastYear: 81000,
    step: 'sales-and-gross-profit',
    glow: ['gross-profit'],
  },
  {
    id: 'staff',
    kind: 'cost',
    thisYear: 48000,
    lastYear: 44000,
    step: 'overheads-and-operating-profit',
    glow: ['overheads', 'movers'],
  },
  {
    id: 'rent',
    kind: 'cost',
    thisYear: 15000,
    lastYear: 15000,
    step: 'overheads-and-operating-profit',
    glow: ['overheads'],
  },
  {
    id: 'energy',
    kind: 'cost',
    thisYear: 6000,
    lastYear: 4000,
    step: 'overheads-and-operating-profit',
    glow: ['overheads'],
  },
  {
    id: 'other',
    kind: 'cost',
    thisYear: 9000,
    lastYear: 7000,
    step: 'overheads-and-operating-profit',
    glow: ['overheads'],
  },
  {
    id: 'operating-profit',
    kind: 'total',
    thisYear: 6000,
    lastYear: 11000,
    step: 'what-a-p-and-l-shows',
    glow: ['operating-profit', 'movers'],
  },
];

/** Where each line's block sits: totals stand on the floor; costs hang down from the running total. */
function waterfall(value: (line: Line) => number) {
  let level = 0;
  return LINES.map((line) => {
    const height = value(line) / PNL_SCALE;
    if (line.kind === 'total') {
      level = height;
      return { line, bottom: 0, height };
    }
    level -= height;
    return { line, bottom: level, height };
  });
}

const THIS_YEAR = waterfall((line) => line.thisYear);
const LAST_YEAR = waterfall((line) => line.lastYear);

/** Profit against cash, on the right: profit, then what left the bank but isn't this quarter's cost. */
const CASH_X = 4.6;
const CASH_ZERO = 1;
const PROFIT = 6000 / CASH_SCALE;
const INSURANCE = 2700 / CASH_SCALE;
const LOAN = 4300 / CASH_SCALE;
const BANK_FALL = 1000 / CASH_SCALE;

/** Steps, in order, so later Steps keep what earlier ones added. */
const ORDER = [
  'what-a-p-and-l-shows',
  'sales-and-gross-profit',
  'overheads-and-operating-profit',
  'comparing-with-last-year',
  'profit-is-not-cash',
  'asking-good-questions',
];
const reached = (stepId: string | null, step: string) =>
  stepId !== null && ORDER.indexOf(stepId) >= ORDER.indexOf(step);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const lastYear = reached(stepId, 'comparing-with-last-year');
  const cash = reached(stepId, 'profit-is-not-cash');
  const glows = (ids: string[]) => ids.some((id) => highlight.has(id));

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The P&L, top to bottom, as a waterfall from left to right */}
      {THIS_YEAR.map(({ line, bottom, height }, i) => {
        const shown = reached(stepId, line.step);
        return (
          <Block
            key={line.id}
            position={[FIRST_X + i * GAP, shown ? bottom + height / 2 : -height / 2 - 0.1, 0]}
            size={[BAR_W, height, BAR_W]}
            color={line.kind === 'total' ? palette.teal : palette.orange}
            highlighted={shown && glows(line.glow)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The same quarter last year, see-through, just behind */}
      {LAST_YEAR.map(({ line, bottom, height }, i) => (
        <Block
          key={`last-${line.id}`}
          position={[FIRST_X + i * GAP, lastYear ? bottom + height / 2 : -height / 2 - 0.1, LAST_YEAR_Z]}
          size={[BAR_W * 0.8, height, BAR_W * 0.8]}
          color={palette.violet}
          highlighted={lastYear && highlight.has('last-year')}
          reducedMotion={reducedMotion}
          opacity={0.4}
        />
      ))}

      {/* Profit against cash: the zero line for the bank balance */}
      <Block
        position={[CASH_X + 1.2, cash ? CASH_ZERO : -0.2, 0]}
        size={[3.6, 0.05, 0.9]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />

      {/* The quarter's operating profit, drawn much bigger */}
      <Block
        position={[CASH_X, cash ? CASH_ZERO + PROFIT / 2 : -PROFIT / 2 - 0.1, 0]}
        size={[BAR_W, PROFIT, BAR_W]}
        color={palette.teal}
        highlighted={cash && highlight.has('profit')}
        reducedMotion={reducedMotion}
      />

      {/* Insurance paid early, then loan repayments: cash out that isn't this quarter's cost */}
      <Block
        position={[CASH_X + 1, cash ? CASH_ZERO + PROFIT - INSURANCE / 2 : -INSURANCE / 2 - 0.1, 0]}
        size={[BAR_W, INSURANCE, BAR_W]}
        color={palette.pink}
        highlighted={cash && highlight.has('cash-out')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[CASH_X + 2, cash ? CASH_ZERO + PROFIT - INSURANCE - LOAN / 2 : -LOAN / 2 - 0.1, 0]}
        size={[BAR_W, LOAN, BAR_W]}
        color={palette.pink}
        highlighted={cash && highlight.has('cash-out')}
        reducedMotion={reducedMotion}
      />

      {/* What's left: the bank balance £1,000 lower */}
      <Block
        position={[CASH_X + 3, cash ? CASH_ZERO - BANK_FALL / 2 : -BANK_FALL / 2 - 0.1, 0]}
        size={[BAR_W, BANK_FALL, BAR_W]}
        color={palette.yellow}
        highlighted={cash && highlight.has('bank')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
